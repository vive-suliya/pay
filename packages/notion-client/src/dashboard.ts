/**
 * Notion Dashboard Manager
 *
 * 프로젝트 진행 상황 대시보드 관리
 */

import { Client } from '@notionhq/client';
import {
  AgentType,
  NotionIssue,
  DashboardStats,
  AGENTS,
} from '@fittingmate/shared-types';
import { NotionIssueManager } from './index';

export class DashboardManager {
  private client: Client;
  private issueManager: NotionIssueManager;
  private dashboardId: string;

  constructor(
    client: Client,
    issueManager: NotionIssueManager,
    dashboardId: string
  ) {
    this.client = client;
    this.issueManager = issueManager;
    this.dashboardId = dashboardId;
  }

  /**
   * 전체 프로젝트 통계 수집
   */
  async getStats(): Promise<DashboardStats> {
    const agentStats: DashboardStats['agentStats'] = {} as any;
    let totalTasks = 0;
    let completed = 0;
    let inProgress = 0;
    let todo = 0;

    // 각 에이전트별 통계 수집
    for (const agent of Object.keys(AGENTS) as AgentType[]) {
      const issues = await this.issueManager.listIssuesByAgent(agent);

      const agentCompleted = issues.filter((i) => i.status === 'Done').length;
      const agentInProgress = issues.filter((i) => i.status === 'In Progress').length;
      const agentTodo = issues.filter((i) => i.status === 'TODO').length;

      agentStats[agent] = {
        total: issues.length,
        completed: agentCompleted,
        inProgress: agentInProgress,
        todo: agentTodo,
      };

      totalTasks += issues.length;
      completed += agentCompleted;
      inProgress += agentInProgress;
      todo += agentTodo;
    }

    // 다음 실행 가능한 작업 찾기
    const nextAvailableTasks = await this.findNextAvailableTasks();

    // 블록된 작업 찾기
    const blockedTasks = await this.findBlockedTasks();

    return {
      totalTasks,
      completed,
      inProgress,
      todo,
      completionRate: totalTasks > 0 ? (completed / totalTasks) * 100 : 0,
      agentStats,
      nextAvailableTasks,
      blockedTasks,
    };
  }

  /**
   * 다음 실행 가능한 작업 찾기
   * (의존성이 모두 완료되고, TODO 상태인 작업)
   */
  private async findNextAvailableTasks(): Promise<NotionIssue[]> {
    const availableTasks: NotionIssue[] = [];

    for (const agent of Object.keys(AGENTS) as AgentType[]) {
      const todoIssues = await this.issueManager.listIssuesByAgent(agent, {
        status: 'TODO',
      });

      for (const issue of todoIssues) {
        // 의존성 확인
        if (!issue.dependencies || issue.dependencies.length === 0) {
          availableTasks.push(issue);
          continue;
        }

        // 모든 의존성이 완료되었는지 확인
        const allDepsCompleted = await this.checkDependenciesCompleted(
          issue.dependencies
        );

        if (allDepsCompleted) {
          availableTasks.push(issue);
        }
      }
    }

    // 우선순위로 정렬
    return availableTasks.sort((a, b) => {
      const priorityOrder = { High: 0, Medium: 1, Low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }

  /**
   * 블록된 작업 찾기
   * (의존성이 완료되지 않아 시작할 수 없는 작업)
   */
  private async findBlockedTasks(): Promise<NotionIssue[]> {
    const blockedTasks: NotionIssue[] = [];

    for (const agent of Object.keys(AGENTS) as AgentType[]) {
      const todoIssues = await this.issueManager.listIssuesByAgent(agent, {
        status: 'TODO',
      });

      for (const issue of todoIssues) {
        if (!issue.dependencies || issue.dependencies.length === 0) {
          continue;
        }

        const allDepsCompleted = await this.checkDependenciesCompleted(
          issue.dependencies
        );

        if (!allDepsCompleted) {
          blockedTasks.push(issue);
        }
      }
    }

    return blockedTasks;
  }

  /**
   * 의존성이 모두 완료되었는지 확인
   */
  private async checkDependenciesCompleted(
    dependencies: string[]
  ): Promise<boolean> {
    for (const depId of dependencies) {
      try {
        const depIssue = await this.issueManager.getIssue(depId);
        if (depIssue.status !== 'Done') {
          return false;
        }
      } catch (error) {
        // 의존성 이슈를 찾을 수 없는 경우 (삭제됨)
        console.warn(`Dependency issue not found: ${depId}`);
      }
    }
    return true;
  }

  /**
   * 대시보드 페이지 업데이트
   */
  async updateDashboard(): Promise<void> {
    const stats = await this.getStats();

    // 대시보드 페이지의 기존 블록 모두 삭제
    const { results: blocks } = await this.client.blocks.children.list({
      block_id: this.dashboardId,
    });

    for (const block of blocks) {
      await this.client.blocks.delete({ block_id: block.id });
    }

    // 새로운 대시보드 내용 생성
    const children = this.buildDashboardBlocks(stats);

    // 대시보드 업데이트
    await this.client.blocks.children.append({
      block_id: this.dashboardId,
      children,
    });
  }

  /**
   * 대시보드 블록 생성
   */
  private buildDashboardBlocks(stats: DashboardStats): any[] {
    return [
      // 제목
      {
        object: 'block',
        type: 'heading_1',
        heading_1: {
          rich_text: [
            {
              text: {
                content: 'FittingMate 프로젝트 대시보드',
              },
            },
          ],
        },
      },
      // 전체 진행 상황
      {
        object: 'block',
        type: 'heading_2',
        heading_2: {
          rich_text: [
            {
              text: {
                content: '📊 전체 진행 상황',
              },
            },
          ],
        },
      },
      {
        object: 'block',
        type: 'bulleted_list_item',
        bulleted_list_item: {
          rich_text: [
            {
              text: {
                content: `전체 작업: ${stats.totalTasks}개`,
              },
            },
          ],
        },
      },
      {
        object: 'block',
        type: 'bulleted_list_item',
        bulleted_list_item: {
          rich_text: [
            {
              text: {
                content: `완료: ${stats.completed}개 (${stats.completionRate.toFixed(1)}%)`,
              },
            },
          ],
        },
      },
      {
        object: 'block',
        type: 'bulleted_list_item',
        bulleted_list_item: {
          rich_text: [
            {
              text: {
                content: `진행 중: ${stats.inProgress}개 (${((stats.inProgress / stats.totalTasks) * 100).toFixed(1)}%)`,
              },
            },
          ],
        },
      },
      {
        object: 'block',
        type: 'bulleted_list_item',
        bulleted_list_item: {
          rich_text: [
            {
              text: {
                content: `대기 중: ${stats.todo}개 (${((stats.todo / stats.totalTasks) * 100).toFixed(1)}%)`,
              },
            },
          ],
        },
      },
      // 에이전트별 현황
      {
        object: 'block',
        type: 'heading_2',
        heading_2: {
          rich_text: [
            {
              text: {
                content: '👥 에이전트별 현황',
              },
            },
          ],
        },
      },
      ...(Object.entries(stats.agentStats) as [AgentType, any][]).map(
        ([agent, agentStat]) => ({
          object: 'block',
          type: 'bulleted_list_item',
          bulleted_list_item: {
            rich_text: [
              {
                text: {
                  content: `${AGENTS[agent].emoji} ${AGENTS[agent].name}: ${agentStat.completed}/${agentStat.total} 완료`,
                },
              },
            ],
          },
        })
      ),
      // 다음 실행 가능한 작업
      {
        object: 'block',
        type: 'heading_2',
        heading_2: {
          rich_text: [
            {
              text: {
                content: '🚀 다음 실행 가능한 작업',
              },
            },
          ],
        },
      },
      ...stats.nextAvailableTasks.slice(0, 5).map((task, idx) => ({
        object: 'block',
        type: 'numbered_list_item',
        numbered_list_item: {
          rich_text: [
            {
              text: {
                content: `[${task.assignee}] ${task.title}`,
                link: {
                  url: task.url,
                },
              },
            },
          ],
        },
      })),
      // 주의 필요
      {
        object: 'block',
        type: 'heading_2',
        heading_2: {
          rich_text: [
            {
              text: {
                content: '⚠️ 주의 필요',
              },
            },
          ],
        },
      },
      ...stats.blockedTasks.slice(0, 5).map((task) => ({
        object: 'block',
        type: 'bulleted_list_item',
        bulleted_list_item: {
          rich_text: [
            {
              text: {
                content: `[${task.assignee}] ${task.title} - 의존성 미완료`,
                link: {
                  url: task.url,
                },
              },
            },
          ],
        },
      })),
    ];
  }
}
