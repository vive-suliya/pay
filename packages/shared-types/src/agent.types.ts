/**
 * AI Agent Types
 * 5개의 가상 AI 에이전트 역할 정의
 */

export type AgentType = 'PM' | 'Designer' | 'Frontend' | 'Backend' | 'AI';

export interface AgentInfo {
  type: AgentType;
  name: string;
  emoji: string;
  description: string;
  responsibilities: string[];
}

export const AGENTS: Record<AgentType, AgentInfo> = {
  PM: {
    type: 'PM',
    name: 'Product Manager',
    emoji: '📋',
    description: '요구사항 분석 및 프로젝트 기획',
    responsibilities: [
      '기능 요구사항 정의',
      '사용자 스토리 작성',
      '기능 명세 문서 작성',
      '우선순위 결정',
      '범위 관리'
    ]
  },
  Designer: {
    type: 'Designer',
    name: 'UI/UX Designer',
    emoji: '🎨',
    description: 'UI/UX 디자인 및 와이어프레임',
    responsibilities: [
      '와이어프레임 설계',
      'UI 컴포넌트 디자인',
      '사용자 플로우 설계',
      '디자인 시스템 관리',
      '프로토타입 제작'
    ]
  },
  Frontend: {
    type: 'Frontend',
    name: 'Frontend Developer',
    emoji: '💻',
    description: 'React 프론트엔드 개발',
    responsibilities: [
      'React 컴포넌트 개발',
      'API 연동',
      '상태 관리',
      'UI 스타일링',
      '프론트엔드 테스트'
    ]
  },
  Backend: {
    type: 'Backend',
    name: 'Backend Developer',
    emoji: '⚙️',
    description: 'Spring Boot 백엔드 개발',
    responsibilities: [
      'REST API 개발',
      '데이터베이스 설계',
      '비즈니스 로직 구현',
      '인증/인가',
      '백엔드 테스트'
    ]
  },
  AI: {
    type: 'AI',
    name: 'AI Engineer',
    emoji: '🤖',
    description: 'AI 모델 개발 및 서비스',
    responsibilities: [
      'AI 모델 개발',
      '모델 학습 및 최적화',
      'AI API 서비스',
      '성능 모니터링',
      '모델 배포'
    ]
  }
};

export interface AgentTask {
  agent: AgentType;
  subject: string;
  description: string;
  dependencies: string[];  // Other task IDs
  estimatedHours?: number;
  category: string;
  relatedFiles?: string[];
  priority?: 'High' | 'Medium' | 'Low';
}

export interface TaskNode {
  id: string;
  task: AgentTask;
  dependencies: string[];
  dependents: string[];
  level: number;  // Depth in DAG
}

export interface WorkflowTemplate {
  name: string;
  description: string;
  tasks: Omit<AgentTask, 'dependencies'>[];
  defaultDependencies?: Record<AgentType, AgentType[]>;
}
