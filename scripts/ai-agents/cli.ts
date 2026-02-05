#!/usr/bin/env node
/**
 * AI Team CLI
 *
 * FittingMate AI 팀 시스템 명령줄 인터페이스
 */

import { program } from 'commander';
import * as dotenv from 'dotenv';
import { TaskOrchestrator, FeatureRequest } from './orchestrator';
import {
  NotionIssueManager,
  createConfigFromEnv,
  AGENTS,
  AgentType,
} from '@fittingmate/notion-client';

dotenv.config();

const orchestrator = new TaskOrchestrator();
let notionManager: NotionIssueManager;

try {
  const config = createConfigFromEnv();
  notionManager = new NotionIssueManager(config);
} catch (error) {
  console.error('❌ Failed to initialize Notion client');
  console.error('Make sure NOTION_API_KEY and database IDs are set in .env');
  process.exit(1);
}

/**
 * 새 기능 요청
 */
program
  .command('request <feature>')
  .description('새로운 기능 요청을 생성하고 작업으로 분해')
  .option('-d, --description <desc>', '상세 설명', '')
  .option('-p, --priority <level>', '우선순위 (high/medium/low)', 'medium')
  .option('-t, --type <type>', '타입 (feature/bug/enhancement)', 'feature')
  .action(async (feature: string, options: any) => {
    console.log('\n🚀 새로운 기능 요청 처리 중...\n');

    const request: FeatureRequest = {
      title: feature,
      description: options.description,
      priority: options.priority,
      type: options.type,
    };

    try {
      // 1. 작업 분해
      console.log('📋 작업 분해 중...');
      const tasks = await orchestrator.decomposeRequest(request);

      console.log(`\n✅ ${tasks.length}개의 작업이 생성되었습니다:\n`);
      tasks.forEach((task, i) => {
        const agent = AGENTS[task.agent];
        console.log(`${i + 1}. ${agent.emoji} [${agent.name}] ${task.subject}`);
        if (task.dependencies.length > 0) {
          console.log(`   의존성: ${task.dependencies.join(', ')}`);
        }
      });

      // 2. Notion 동기화
      console.log('\n📤 Notion에 동기화 중...');
      const taskIdMap = await orchestrator.syncToNotion(tasks);

      console.log('\n✅ Notion 동기화 완료!\n');

      // 3. 작업 ID 출력
      console.log('📝 생성된 이슈 ID:');
      for (const [taskId, notionId] of Object.entries(taskIdMap)) {
        console.log(`  ${taskId}: ${notionId}`);
      }

      // 4. 다음 단계 안내
      console.log('\n🎯 다음 단계:');
      console.log('1. Notion에서 각 이슈 확인');
      console.log('2. "pnpm ai-team next" 명령으로 다음 작업 확인');
      console.log('3. Claude Code와 대화하며 작업 수행\n');

    } catch (error: any) {
      console.error('❌ 오류 발생:', error.message);
      process.exit(1);
    }
  });

/**
 * 작업 목록 조회
 */
program
  .command('list')
  .description('모든 작업 목록 조회')
  .option('-a, --agent <agent>', '특정 에이전트의 작업만 조회')
  .option('-s, --status <status>', '상태 필터 (TODO/In Progress/Done)')
  .action(async (options: any) => {
    console.log('\n📋 작업 목록 조회 중...\n');

    try {
      const agents: AgentType[] = options.agent
        ? [options.agent as AgentType]
        : ['PM', 'Designer', 'Frontend', 'Backend', 'AI'];

      for (const agent of agents) {
        const agentInfo = AGENTS[agent];
        const issues = await notionManager.listIssuesByAgent(agent, {
          status: options.status,
        });

        if (issues.length === 0) continue;

        console.log(`${agentInfo.emoji} ${agentInfo.name} (${issues.length}개)`);
        console.log('─'.repeat(50));

        issues.forEach((issue, idx) => {
          const statusEmoji = {
            TODO: '⏳',
            'In Progress': '🔄',
            Done: '✅',
          }[issue.status];

          console.log(
            `${idx + 1}. ${statusEmoji} [${issue.priority}] ${issue.title}`
          );
          console.log(`   ID: ${issue.id}`);
          console.log(`   URL: ${issue.url}`);
        });

        console.log('');
      }
    } catch (error: any) {
      console.error('❌ 오류 발생:', error.message);
      process.exit(1);
    }
  });

/**
 * 다음 작업 확인
 */
program
  .command('next')
  .description('다음 실행 가능한 작업 조회')
  .action(async () => {
    console.log('\n🚀 다음 실행 가능한 작업 조회 중...\n');

    try {
      const availableTasks = [];

      for (const agent of ['PM', 'Designer', 'Frontend', 'Backend', 'AI'] as AgentType[]) {
        const todoIssues = await notionManager.listIssuesByAgent(agent, {
          status: 'TODO',
        });

        for (const issue of todoIssues) {
          // 간단한 의존성 체크 (실제로는 더 정교한 로직 필요)
          if (!issue.dependencies || issue.dependencies.length === 0) {
            availableTasks.push(issue);
          }
        }
      }

      if (availableTasks.length === 0) {
        console.log('⏳ 현재 실행 가능한 작업이 없습니다.\n');
        return;
      }

      console.log(`✅ ${availableTasks.length}개의 작업을 시작할 수 있습니다:\n`);

      availableTasks.slice(0, 5).forEach((task, idx) => {
        const agent = AGENTS[task.assignee];
        console.log(`${idx + 1}. ${agent.emoji} [${agent.name}] ${task.title}`);
        console.log(`   우선순위: ${task.priority}`);
        console.log(`   URL: ${task.url}\n`);
      });

    } catch (error: any) {
      console.error('❌ 오류 발생:', error.message);
      process.exit(1);
    }
  });

/**
 * 작업 완료 처리
 */
program
  .command('complete <issueId>')
  .description('작업을 완료 상태로 변경')
  .action(async (issueId: string) => {
    console.log(`\n✅ 작업 완료 처리 중: ${issueId}\n`);

    try {
      await notionManager.updateIssueStatus(issueId, 'Done');
      console.log('✅ 작업이 완료 상태로 변경되었습니다!\n');
    } catch (error: any) {
      console.error('❌ 오류 발생:', error.message);
      process.exit(1);
    }
  });

/**
 * 작업 시작 처리
 */
program
  .command('start <issueId>')
  .description('작업을 진행 중 상태로 변경')
  .action(async (issueId: string) => {
    console.log(`\n🔄 작업 시작: ${issueId}\n`);

    try {
      await notionManager.updateIssueStatus(issueId, 'In Progress');
      const issue = await notionManager.getIssue(issueId);

      console.log('✅ 작업이 진행 중 상태로 변경되었습니다!\n');
      console.log(`📋 작업 정보:`);
      console.log(`제목: ${issue.title}`);
      console.log(`설명: ${issue.description}`);
      console.log(`담당자: ${AGENTS[issue.assignee].emoji} ${AGENTS[issue.assignee].name}\n`);

    } catch (error: any) {
      console.error('❌ 오류 발생:', error.message);
      process.exit(1);
    }
  });

/**
 * 작업 상세 조회
 */
program
  .command('show <issueId>')
  .description('작업 상세 정보 조회')
  .action(async (issueId: string) => {
    console.log(`\n📋 작업 상세 정보 조회: ${issueId}\n`);

    try {
      const issue = await notionManager.getIssue(issueId);
      const agent = AGENTS[issue.assignee];

      console.log(`${agent.emoji} ${agent.name}`);
      console.log('─'.repeat(50));
      console.log(`제목: ${issue.title}`);
      console.log(`설명: ${issue.description}`);
      console.log(`상태: ${issue.status}`);
      console.log(`우선순위: ${issue.priority}`);
      console.log(`카테고리: ${issue.category}`);
      if (issue.deadline) {
        console.log(`마감일: ${issue.deadline.toLocaleDateString()}`);
      }
      if (issue.relatedFiles && issue.relatedFiles.length > 0) {
        console.log(`관련 파일: ${issue.relatedFiles.join(', ')}`);
      }
      if (issue.dependencies && issue.dependencies.length > 0) {
        console.log(`의존성: ${issue.dependencies.join(', ')}`);
      }
      console.log(`URL: ${issue.url}\n`);

    } catch (error: any) {
      console.error('❌ 오류 발생:', error.message);
      process.exit(1);
    }
  });

program.version('1.0.0');
program.parse(process.argv);
