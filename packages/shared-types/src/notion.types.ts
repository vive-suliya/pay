/**
 * Notion API Types
 * Notion 데이터베이스 및 이슈 관리를 위한 타입 정의
 */

import { AgentType } from './agent.types';

export type IssueStatus = 'TODO' | 'In Progress' | 'Done';

export type IssuePriority = 'High' | 'Medium' | 'Low';

export interface IssueTemplate {
  title: string;
  description: string;
  assignee: AgentType;
  status: IssueStatus;
  priority: IssuePriority;
  deadline?: Date;
  category: string;
  relatedFiles?: string[];
  dependencies?: string[];  // Notion page IDs
  metrics?: Record<string, number>;
}

export interface NotionIssue extends IssueTemplate {
  id: string;  // Notion page ID
  url: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IssueFilter {
  status?: IssueStatus;
  priority?: IssuePriority;
  category?: string;
  startDate?: Date;
  endDate?: Date;
}

export interface DatabaseConfig {
  agent: AgentType;
  name: string;
  emoji: string;
  categories: string[];  // Agent-specific categories
}

export const DATABASE_CONFIGS: Record<AgentType, DatabaseConfig> = {
  PM: {
    agent: 'PM',
    name: '기획 이슈',
    emoji: '📋',
    categories: [
      '요구사항',
      '기능명세',
      '사용자스토리',
      '범위관리',
      '우선순위결정'
    ]
  },
  Designer: {
    agent: 'Designer',
    name: '디자인 이슈',
    emoji: '🎨',
    categories: [
      '와이어프레임',
      'UI컴포넌트',
      '사용자플로우',
      '디자인시스템',
      '프로토타입'
    ]
  },
  Frontend: {
    agent: 'Frontend',
    name: '프론트엔드 이슈',
    emoji: '💻',
    categories: [
      '컴포넌트',
      'API연동',
      '상태관리',
      '스타일링',
      '테스트'
    ]
  },
  Backend: {
    agent: 'Backend',
    name: '백엔드 이슈',
    emoji: '⚙️',
    categories: [
      'API',
      '데이터베이스',
      '비즈니스로직',
      '인증인가',
      '테스트'
    ]
  },
  AI: {
    agent: 'AI',
    name: 'AI 이슈',
    emoji: '🤖',
    categories: [
      '모델개발',
      '학습',
      'API서비스',
      '성능최적화',
      '배포'
    ]
  }
};

export interface NotionWorkspace {
  dashboardId: string;
  databases: Record<AgentType, string>;  // Database IDs
}

export interface DashboardStats {
  totalTasks: number;
  completed: number;
  inProgress: number;
  todo: number;
  completionRate: number;
  agentStats: Record<AgentType, {
    total: number;
    completed: number;
    inProgress: number;
    todo: number;
  }>;
  nextAvailableTasks: NotionIssue[];
  blockedTasks: NotionIssue[];
}
