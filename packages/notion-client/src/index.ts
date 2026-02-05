/**
 * Notion Issue Manager
 *
 * Notion API를 통한 이슈 관리 클라이언트
 */

import { Client } from '@notionhq/client';
import {
  AgentType,
  IssueTemplate,
  NotionIssue,
  IssueFilter,
  IssueStatus,
} from '@fittingmate/shared-types';

export interface NotionConfig {
  apiKey: string;
  databases: Record<AgentType, string>;
}

export class NotionIssueManager {
  private client: Client;
  private databases: Record<AgentType, string>;

  constructor(config: NotionConfig) {
    this.client = new Client({ auth: config.apiKey });
    this.databases = config.databases;
  }

  /**
   * 이슈 생성
   */
  async createIssue(agent: AgentType, issue: IssueTemplate): Promise<string> {
    const databaseId = this.databases[agent];

    if (!databaseId) {
      throw new Error(`Database ID not found for agent: ${agent}`);
    }

    const response = await this.client.pages.create({
      parent: {
        type: 'database_id',
        database_id: databaseId,
      },
      properties: {
        제목: {
          title: [
            {
              text: {
                content: issue.title,
              },
            },
          ],
        },
        설명: {
          rich_text: [
            {
              text: {
                content: issue.description,
              },
            },
          ],
        },
        담당자: {
          select: {
            name: issue.assignee,
          },
        },
        상태: {
          select: {
            name: issue.status,
          },
        },
        우선순위: {
          select: {
            name: issue.priority,
          },
        },
        ...(issue.deadline && {
          마감일: {
            date: {
              start: issue.deadline.toISOString().split('T')[0],
            },
          },
        }),
        카테고리: {
          select: {
            name: issue.category,
          },
        },
        ...(issue.relatedFiles && {
          관련파일: {
            rich_text: [
              {
                text: {
                  content: issue.relatedFiles.join(', '),
                },
              },
            ],
          },
        }),
        ...(issue.dependencies && {
          의존성: {
            rich_text: [
              {
                text: {
                  content: issue.dependencies.join(', '),
                },
              },
            ],
          },
        }),
        ...(issue.metrics && {
          메트릭: {
            number: Object.values(issue.metrics)[0] || 0,
          },
        }),
      },
    });

    return response.id;
  }

  /**
   * 이슈 상태 업데이트
   */
  async updateIssueStatus(issueId: string, status: IssueStatus): Promise<void> {
    await this.client.pages.update({
      page_id: issueId,
      properties: {
        상태: {
          select: {
            name: status,
          },
        },
      },
    });
  }

  /**
   * 이슈 조회
   */
  async getIssue(issueId: string): Promise<NotionIssue> {
    const response = await this.client.pages.retrieve({
      page_id: issueId,
    });

    return this.parseNotionPage(response);
  }

  /**
   * 에이전트별 이슈 목록 조회
   */
  async listIssuesByAgent(
    agent: AgentType,
    filter?: IssueFilter
  ): Promise<NotionIssue[]> {
    const databaseId = this.databases[agent];

    if (!databaseId) {
      throw new Error(`Database ID not found for agent: ${agent}`);
    }

    const queryFilter: any = {
      and: [],
    };

    if (filter?.status) {
      queryFilter.and.push({
        property: '상태',
        select: {
          equals: filter.status,
        },
      });
    }

    if (filter?.priority) {
      queryFilter.and.push({
        property: '우선순위',
        select: {
          equals: filter.priority,
        },
      });
    }

    if (filter?.category) {
      queryFilter.and.push({
        property: '카테고리',
        select: {
          equals: filter.category,
        },
      });
    }

    const response = await this.client.databases.query({
      database_id: databaseId,
      filter: queryFilter.and.length > 0 ? queryFilter : undefined,
      sorts: [
        {
          property: '생성일',
          direction: 'descending',
        },
      ],
    });

    return response.results.map((page) => this.parseNotionPage(page));
  }

  /**
   * 이슈 간 의존성 설정
   */
  async setDependency(issueId: string, dependsOn: string[]): Promise<void> {
    await this.client.pages.update({
      page_id: issueId,
      properties: {
        의존성: {
          rich_text: [
            {
              text: {
                content: dependsOn.join(', '),
              },
            },
          ],
        },
      },
    });
  }

  /**
   * 이슈 삭제 (아카이브)
   */
  async deleteIssue(issueId: string): Promise<void> {
    await this.client.pages.update({
      page_id: issueId,
      archived: true,
    });
  }

  /**
   * Notion 페이지를 NotionIssue로 파싱
   */
  private parseNotionPage(page: any): NotionIssue {
    const props = page.properties;

    const title = props.제목?.title?.[0]?.text?.content || '';
    const description = props.설명?.rich_text?.[0]?.text?.content || '';
    const assignee = props.담당자?.select?.name as AgentType;
    const status = props.상태?.select?.name as IssueStatus;
    const priority = props.우선순위?.select?.name as any;
    const deadline = props.마감일?.date?.start
      ? new Date(props.마감일.date.start)
      : undefined;
    const category = props.카테고리?.select?.name || '';
    const relatedFiles = props.관련파일?.rich_text?.[0]?.text?.content
      ?.split(', ')
      .filter(Boolean);
    const dependencies = props.의존성?.rich_text?.[0]?.text?.content
      ?.split(', ')
      .filter(Boolean);
    const metrics = props.메트릭?.number
      ? { default: props.메트릭.number }
      : undefined;

    return {
      id: page.id,
      url: page.url,
      title,
      description,
      assignee,
      status,
      priority,
      deadline,
      category,
      relatedFiles,
      dependencies,
      metrics,
      createdAt: new Date(page.created_time),
      updatedAt: new Date(page.last_edited_time),
    };
  }
}

/**
 * 환경 변수로부터 NotionConfig 생성
 */
export function createConfigFromEnv(): NotionConfig {
  const apiKey = process.env.NOTION_API_KEY;
  if (!apiKey) {
    throw new Error('NOTION_API_KEY is required');
  }

  return {
    apiKey,
    databases: {
      PM: process.env.NOTION_DB_PM || '',
      Designer: process.env.NOTION_DB_DESIGNER || '',
      Frontend: process.env.NOTION_DB_FRONTEND || '',
      Backend: process.env.NOTION_DB_BACKEND || '',
      AI: process.env.NOTION_DB_AI || '',
    },
  };
}

export * from '@fittingmate/shared-types';
