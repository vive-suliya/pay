#!/usr/bin/env node
/**
 * Notion Workspace Setup Script
 *
 * 이 스크립트는 FittingMate AI 팀 시스템을 위한 Notion 워크스페이스를 초기화합니다.
 *
 * 실행 방법:
 * NOTION_API_KEY=your_key pnpm tsx src/setup-workspace.ts
 *
 * 생성되는 구조:
 * - FittingMate 프로젝트 대시보드 페이지
 * - 5개의 이슈 데이터베이스 (PM, Designer, Frontend, Backend, AI)
 */

import { Client } from '@notionhq/client';
import * as dotenv from 'dotenv';
import { AgentType, DATABASE_CONFIGS } from '@fittingmate/shared-types';

dotenv.config();

const NOTION_API_KEY = process.env.NOTION_API_KEY;

if (!NOTION_API_KEY) {
  console.error('❌ NOTION_API_KEY environment variable is required');
  console.error('Usage: NOTION_API_KEY=your_key pnpm tsx src/setup-workspace.ts');
  process.exit(1);
}

const notion = new Client({ auth: NOTION_API_KEY });

/**
 * 대시보드 페이지 생성
 */
async function createDashboardPage(): Promise<string> {
  console.log('📄 Creating dashboard page...');

  const response = await notion.pages.create({
    parent: {
      type: 'page_id',
      page_id: process.env.NOTION_PARENT_PAGE_ID || 'workspace',
    } as any,
    properties: {
      title: {
        title: [
          {
            text: {
              content: 'FittingMate 프로젝트 대시보드',
            },
          },
        ],
      },
    },
    icon: {
      type: 'emoji',
      emoji: '🎯',
    },
    children: [
      {
        object: 'block',
        type: 'heading_1',
        heading_1: {
          rich_text: [
            {
              text: {
                content: 'FittingMate AI 팀 시스템',
              },
            },
          ],
        },
      },
      {
        object: 'block',
        type: 'paragraph',
        paragraph: {
          rich_text: [
            {
              text: {
                content: '5개의 AI 에이전트가 협업하는 자동화된 개발 시스템',
              },
            },
          ],
        },
      },
    ],
  });

  console.log(`✅ Dashboard created: ${response.id}`);
  return response.id;
}

/**
 * 이슈 데이터베이스 생성
 */
async function createIssueDatabase(
  dashboardId: string,
  agent: AgentType
): Promise<string> {
  const config = DATABASE_CONFIGS[agent];
  console.log(`📊 Creating database for ${config.emoji} ${config.name}...`);

  const response = await notion.databases.create({
    parent: {
      type: 'page_id',
      page_id: dashboardId,
    },
    title: [
      {
        text: {
          content: `${config.emoji} ${config.name}`,
        },
      },
    ],
    icon: {
      type: 'emoji',
      emoji: config.emoji,
    },
    properties: {
      제목: {
        title: {},
      },
      설명: {
        rich_text: {},
      },
      담당자: {
        select: {
          options: [
            { name: agent, color: 'blue' },
          ],
        },
      },
      상태: {
        select: {
          options: [
            { name: 'TODO', color: 'gray' },
            { name: 'In Progress', color: 'yellow' },
            { name: 'Done', color: 'green' },
          ],
        },
      },
      우선순위: {
        select: {
          options: [
            { name: 'High', color: 'red' },
            { name: 'Medium', color: 'yellow' },
            { name: 'Low', color: 'gray' },
          ],
        },
      },
      마감일: {
        date: {},
      },
      카테고리: {
        select: {
          options: config.categories.map((cat, idx) => ({
            name: cat,
            color: ['blue', 'purple', 'pink', 'orange', 'green'][idx % 5] as any,
          })),
        },
      },
      관련파일: {
        rich_text: {},
      },
      의존성: {
        rich_text: {},
      },
      메트릭: {
        number: {},
      },
      생성일: {
        created_time: {},
      },
      수정일: {
        last_edited_time: {},
      },
    },
  });

  console.log(`✅ Database created for ${config.name}: ${response.id}`);
  return response.id;
}

/**
 * 메인 실행 함수
 */
async function main() {
  console.log('🚀 Starting Notion workspace setup...\n');

  try {
    // 1. 대시보드 페이지 생성
    const dashboardId = await createDashboardPage();
    console.log('');

    // 2. 5개 데이터베이스 생성
    const databases: Record<AgentType, string> = {} as any;

    for (const agent of ['PM', 'Designer', 'Frontend', 'Backend', 'AI'] as AgentType[]) {
      const dbId = await createIssueDatabase(dashboardId, agent);
      databases[agent] = dbId;
      console.log('');
    }

    // 3. 결과 출력
    console.log('✅ Workspace setup completed!\n');
    console.log('📋 Copy these IDs to your .env file:\n');
    console.log(`NOTION_DASHBOARD_PAGE_ID=${dashboardId}`);
    console.log(`NOTION_DB_PM=${databases.PM}`);
    console.log(`NOTION_DB_DESIGNER=${databases.Designer}`);
    console.log(`NOTION_DB_FRONTEND=${databases.Frontend}`);
    console.log(`NOTION_DB_BACKEND=${databases.Backend}`);
    console.log(`NOTION_DB_AI=${databases.AI}`);
    console.log('');
    console.log(`🔗 Dashboard URL: https://notion.so/${dashboardId.replace(/-/g, '')}`);

  } catch (error) {
    console.error('❌ Error setting up workspace:', error);
    process.exit(1);
  }
}

main();
