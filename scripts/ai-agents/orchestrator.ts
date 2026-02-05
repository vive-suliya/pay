/**
 * Task Orchestrator
 *
 * 사용자 요청을 분석하여 5개 역할별 작업으로 분해하는 시스템
 */

import {
  AgentType,
  AgentTask,
  TaskNode,
  WorkflowTemplate,
  AGENTS,
} from '@fittingmate/shared-types';
import {
  NotionIssueManager,
  IssueTemplate,
  createConfigFromEnv,
} from '@fittingmate/notion-client';

export interface FeatureRequest {
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  type: 'feature' | 'bug' | 'enhancement';
}

export class TaskOrchestrator {
  private notionManager: NotionIssueManager;

  constructor() {
    const config = createConfigFromEnv();
    this.notionManager = new NotionIssueManager(config);
  }

  /**
   * 기능 요청을 에이전트별 작업으로 분해
   */
  async decomposeRequest(request: FeatureRequest): Promise<AgentTask[]> {
    // 요청 타입에 따라 적절한 템플릿 선택
    const template = this.selectTemplate(request);

    if (template) {
      return this.applyTemplate(template, request);
    }

    // 템플릿이 없는 경우 기본 분해 로직
    return this.defaultDecompose(request);
  }

  /**
   * 템플릿 선택
   */
  private selectTemplate(request: FeatureRequest): WorkflowTemplate | null {
    const { type, title } = request;

    // 키워드 기반 템플릿 매칭
    if (title.includes('페이지') || title.includes('화면')) {
      return require('./templates/new-page.json');
    }

    if (
      title.includes('AI') ||
      title.includes('모델') ||
      title.includes('추천') ||
      title.includes('피팅')
    ) {
      return require('./templates/ai-feature.json');
    }

    if (type === 'bug') {
      return require('./templates/bug-fix.json');
    }

    return null;
  }

  /**
   * 템플릿 적용
   */
  private applyTemplate(
    template: WorkflowTemplate,
    request: FeatureRequest
  ): AgentTask[] {
    const tasks: AgentTask[] = [];

    // 템플릿의 각 작업을 실제 작업으로 변환
    for (const taskTemplate of template.tasks) {
      const task: AgentTask = {
        agent: taskTemplate.agent,
        subject: taskTemplate.subject.replace('{기능명}', request.title).replace('{페이지명}', request.title),
        description: taskTemplate.description + '\n\n' + request.description,
        dependencies: [],
        category: taskTemplate.category,
        priority: this.mapPriority(request.priority),
      };

      tasks.push(task);
    }

    // 의존성 설정 (템플릿의 기본 의존성 또는 순차적)
    if (template.defaultDependencies) {
      for (let i = 0; i < tasks.length; i++) {
        const task = tasks[i];
        const deps = template.defaultDependencies[task.agent] || [];

        task.dependencies = tasks
          .filter((t, idx) => idx < i && deps.includes(t.agent))
          .map((t) => `${t.agent}-task`);
      }
    } else {
      // 순차적 의존성 (이전 작업에 의존)
      for (let i = 1; i < tasks.length; i++) {
        tasks[i].dependencies = [`${tasks[i - 1].agent}-task`];
      }
    }

    return tasks;
  }

  /**
   * 기본 작업 분해 로직
   */
  private defaultDecompose(request: FeatureRequest): AgentTask[] {
    const { title, description, priority } = request;

    return [
      {
        agent: 'PM',
        subject: `${title} - 요구사항 분석`,
        description: `기능: ${title}\n\n${description}\n\n작업:\n- 요구사항 정의\n- 사용자 스토리 작성\n- 기능 명세`,
        dependencies: [],
        category: '요구사항',
        priority: this.mapPriority(priority),
      },
      {
        agent: 'Designer',
        subject: `${title} - UI 설계`,
        description: `기능: ${title}\n\n${description}\n\n작업:\n- 와이어프레임 설계\n- UI 컴포넌트 디자인\n- 사용자 플로우`,
        dependencies: ['PM-task'],
        category: '와이어프레임',
        priority: this.mapPriority(priority),
      },
      {
        agent: 'Backend',
        subject: `${title} - API 개발`,
        description: `기능: ${title}\n\n${description}\n\n작업:\n- API 엔드포인트 설계\n- 데이터베이스 스키마\n- 비즈니스 로직 구현`,
        dependencies: ['PM-task'],
        category: 'API',
        priority: this.mapPriority(priority),
      },
      {
        agent: 'Frontend',
        subject: `${title} - UI 구현`,
        description: `기능: ${title}\n\n${description}\n\n작업:\n- React 컴포넌트 개발\n- API 연동\n- 스타일링`,
        dependencies: ['Designer-task', 'Backend-task'],
        category: '컴포넌트',
        priority: this.mapPriority(priority),
      },
    ];
  }

  /**
   * 우선순위 매핑
   */
  private mapPriority(priority: string): 'High' | 'Medium' | 'Low' {
    switch (priority) {
      case 'high':
        return 'High';
      case 'low':
        return 'Low';
      default:
        return 'Medium';
    }
  }

  /**
   * 작업을 Notion에 동기화
   */
  async syncToNotion(tasks: AgentTask[]): Promise<Record<string, string>> {
    const taskIdMap: Record<string, string> = {};

    // 1차: 모든 작업 생성 (의존성 제외)
    for (const task of tasks) {
      const issueTemplate: IssueTemplate = {
        title: task.subject,
        description: task.description,
        assignee: task.agent,
        status: 'TODO',
        priority: task.priority || 'Medium',
        category: task.category,
        relatedFiles: task.relatedFiles,
      };

      const notionId = await this.notionManager.createIssue(
        task.agent,
        issueTemplate
      );

      taskIdMap[`${task.agent}-task`] = notionId;
    }

    // 2차: 의존성 설정
    for (const task of tasks) {
      if (task.dependencies && task.dependencies.length > 0) {
        const depIds = task.dependencies
          .map((dep) => taskIdMap[dep])
          .filter(Boolean);

        if (depIds.length > 0) {
          await this.notionManager.setDependency(
            taskIdMap[`${task.agent}-task`],
            depIds
          );
        }
      }
    }

    return taskIdMap;
  }

  /**
   * 작업 의존성 그래프 생성 (DAG)
   */
  buildDependencyGraph(tasks: AgentTask[]): TaskNode[] {
    const nodes: TaskNode[] = tasks.map((task, idx) => ({
      id: `${task.agent}-${idx}`,
      task,
      dependencies: task.dependencies || [],
      dependents: [],
      level: 0,
    }));

    // 의존성 관계 설정
    for (const node of nodes) {
      for (const depId of node.dependencies) {
        const depNode = nodes.find((n) => n.id === depId);
        if (depNode) {
          depNode.dependents.push(node.id);
        }
      }
    }

    // 레벨 계산 (위상 정렬)
    this.calculateLevels(nodes);

    return nodes;
  }

  /**
   * 위상 정렬로 작업 레벨 계산
   */
  private calculateLevels(nodes: TaskNode[]): void {
    const visited = new Set<string>();
    const stack: string[] = [];

    const dfs = (nodeId: string, level: number) => {
      if (visited.has(nodeId)) return;
      visited.add(nodeId);

      const node = nodes.find((n) => n.id === nodeId);
      if (!node) return;

      node.level = Math.max(node.level, level);

      for (const depId of node.dependents) {
        dfs(depId, level + 1);
      }
    };

    // 의존성이 없는 노드부터 시작
    for (const node of nodes) {
      if (node.dependencies.length === 0) {
        dfs(node.id, 0);
      }
    }
  }

  /**
   * 실행 순서 결정
   */
  getExecutionOrder(nodes: TaskNode[]): TaskNode[][] {
    const maxLevel = Math.max(...nodes.map((n) => n.level));
    const levels: TaskNode[][] = [];

    for (let i = 0; i <= maxLevel; i++) {
      levels.push(nodes.filter((n) => n.level === i));
    }

    return levels;
  }
}
