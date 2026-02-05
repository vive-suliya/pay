# FittingMate AI 팀 시스템 아키텍처

## 시스템 개요

FittingMate AI 팀 시스템은 다음과 같은 구성 요소로 이루어져 있습니다:

```
┌─────────────────────────────────────────────────────────────┐
│                          사용자                              │
│                    (Claude Code 대화)                        │
└────────────┬────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────┐
│                     CLI Interface                            │
│                    (scripts/ai-agents)                       │
│  ┌──────────────┐  ┌─────────────┐  ┌──────────────┐       │
│  │   request    │  │    list     │  │   complete   │       │
│  │     next     │  │    start    │  │     show     │       │
│  └──────────────┘  └─────────────┘  └──────────────┘       │
└────────────┬────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────┐
│                    Task Orchestrator                         │
│                  (orchestrator.ts)                           │
│  ┌──────────────────────────────────────────────────┐       │
│  │  1. 요청 분석 및 템플릿 선택                     │       │
│  │  2. 작업 분해 (5개 에이전트별)                  │       │
│  │  3. 의존성 그래프 생성 (DAG)                    │       │
│  │  4. Notion 동기화                               │       │
│  └──────────────────────────────────────────────────┘       │
└────────────┬────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────┐
│                  Notion Issue Manager                        │
│                (packages/notion-client)                      │
│  ┌──────────────────────────────────────────────────┐       │
│  │  - createIssue()                                 │       │
│  │  - updateIssueStatus()                           │       │
│  │  - listIssuesByAgent()                           │       │
│  │  - setDependency()                               │       │
│  └──────────────────────────────────────────────────┘       │
└────────────┬────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────┐
│                       Notion API                             │
│  ┌──────┬──────┬──────┬──────┬──────┐                       │
│  │  📋  │  🎨  │  💻  │  ⚙️  │  🤖  │                       │
│  │  PM  │ Des  │  FE  │  BE  │  AI  │                       │
│  │  DB  │  DB  │  DB  │  DB  │  DB  │                       │
│  └──────┴──────┴──────┴──────┴──────┘                       │
└─────────────────────────────────────────────────────────────┘
```

## 핵심 컴포넌트

### 1. CLI Interface (`scripts/ai-agents/cli.ts`)

사용자와 시스템 간 인터페이스를 제공합니다.

**주요 기능:**
- `request`: 새 기능 요청 생성
- `list`: 작업 목록 조회
- `next`: 다음 실행 가능한 작업 조회
- `start`: 작업 시작
- `complete`: 작업 완료
- `show`: 작업 상세 조회

### 2. Task Orchestrator (`scripts/ai-agents/orchestrator.ts`)

기능 요청을 5개 에이전트별 작업으로 분해하고 오케스트레이션합니다.

**주요 클래스:**
```typescript
class TaskOrchestrator {
  async decomposeRequest(request: FeatureRequest): Promise<AgentTask[]>
  async syncToNotion(tasks: AgentTask[]): Promise<Record<string, string>>
  buildDependencyGraph(tasks: AgentTask[]): TaskNode[]
  getExecutionOrder(nodes: TaskNode[]): TaskNode[][]
}
```

**작업 분해 프로세스:**

```
Feature Request
      │
      ▼
  Template Selection
  (키워드 기반 매칭)
      │
      ├─→ new-page.json (페이지 개발)
      ├─→ ai-feature.json (AI 기능)
      ├─→ bug-fix.json (버그 수정)
      └─→ default (기본 분해)
      │
      ▼
  Task Generation
  (5개 에이전트별)
      │
      ├─→ PM Task
      ├─→ Designer Task
      ├─→ Frontend Task
      ├─→ Backend Task
      └─→ AI Task
      │
      ▼
  Dependency Setup
  (DAG 생성)
      │
      ▼
  Notion Sync
```

### 3. Notion Issue Manager (`packages/notion-client/src/index.ts`)

Notion API를 통한 이슈 관리 클라이언트입니다.

**주요 클래스:**
```typescript
class NotionIssueManager {
  async createIssue(agent: AgentType, issue: IssueTemplate): Promise<string>
  async updateIssueStatus(issueId: string, status: IssueStatus): Promise<void>
  async getIssue(issueId: string): Promise<NotionIssue>
  async listIssuesByAgent(agent: AgentType, filter?: IssueFilter): Promise<NotionIssue[]>
  async setDependency(issueId: string, dependsOn: string[]): Promise<void>
}
```

### 4. Dashboard Manager (`packages/notion-client/src/dashboard.ts`)

프로젝트 진행 상황을 대시보드로 시각화합니다.

**주요 클래스:**
```typescript
class DashboardManager {
  async getStats(): Promise<DashboardStats>
  async updateDashboard(): Promise<void>
  private async findNextAvailableTasks(): Promise<NotionIssue[]>
  private async findBlockedTasks(): Promise<NotionIssue[]>
}
```

## 데이터 흐름

### 작업 생성 흐름

```
1. User Input
   pnpm ai-team request "로그인 기능"

2. CLI receives command
   cli.ts: request command

3. Orchestrator decomposes request
   orchestrator.ts: decomposeRequest()
   → Template selection
   → Task generation (PM, Designer, Backend, Frontend)
   → Dependency setup

4. Sync to Notion
   orchestrator.ts: syncToNotion()
   → NotionIssueManager.createIssue() × 4
   → NotionIssueManager.setDependency()

5. Return to user
   → Display created tasks
   → Display Notion URLs
```

### 작업 실행 흐름

```
1. User checks next task
   pnpm ai-team next

2. CLI queries Notion
   cli.ts: next command
   → NotionIssueManager.listIssuesByAgent()
   → Filter by status = TODO
   → Check dependencies

3. Display available tasks

4. User starts task
   pnpm ai-team start <issue-id>

5. Update Notion
   NotionIssueManager.updateIssueStatus(id, "In Progress")

6. User works with Claude Code
   "PM 역할로 요구사항 문서 작성해줘"

7. User completes task
   pnpm ai-team complete <issue-id>

8. Update Notion
   NotionIssueManager.updateIssueStatus(id, "Done")
```

## 의존성 관리

### DAG (Directed Acyclic Graph) 구조

```
       PM Task
      /   |   \
     /    |    \
    ▼     ▼     ▼
 Designer Backend AI
    \      |     /
     \     |    /
      ▼    ▼   ▼
      Frontend
```

**레벨 계산:**
- Level 0: PM (의존성 없음)
- Level 1: Designer, Backend, AI (PM에 의존)
- Level 2: Frontend (Designer, Backend에 의존)

### 의존성 체크

```typescript
// 작업 시작 가능 여부 확인
async function canStart(task: NotionIssue): boolean {
  if (!task.dependencies || task.dependencies.length === 0) {
    return true;
  }

  for (const depId of task.dependencies) {
    const depTask = await getIssue(depId);
    if (depTask.status !== 'Done') {
      return false;
    }
  }

  return true;
}
```

## 워크플로우 템플릿

### 템플릿 구조

```typescript
interface WorkflowTemplate {
  name: string;
  description: string;
  tasks: Array<{
    agent: AgentType;
    subject: string;
    description: string;
    category: string;
  }>;
  defaultDependencies?: Record<AgentType, AgentType[]>;
}
```

### 템플릿 적용 프로세스

```
1. Request Analysis
   → 키워드 추출 (페이지, AI, 버그 등)

2. Template Matching
   → "페이지" → new-page.json
   → "AI" → ai-feature.json
   → "버그" → bug-fix.json

3. Template Application
   → Placeholder 치환 ({기능명}, {페이지명})
   → Dependency 설정

4. Task Generation
   → AgentTask[] 생성
```

## 확장성

### 새로운 에이전트 추가

1. `shared-types/src/agent.types.ts`에 AgentType 추가
2. `shared-types/src/notion.types.ts`에 DatabaseConfig 추가
3. `setup-workspace.ts`에서 데이터베이스 생성 로직 추가
4. 템플릿 업데이트

### 새로운 템플릿 추가

1. `scripts/ai-agents/templates/` 디렉토리에 JSON 파일 생성
2. `orchestrator.ts`의 `selectTemplate()` 메서드에 매칭 로직 추가

### 새로운 기능 추가

CLI 명령 추가:
```typescript
// cli.ts
program
  .command('my-command <arg>')
  .description('My custom command')
  .action(async (arg: string) => {
    // Implementation
  });
```

## 성능 고려사항

### Notion API Rate Limiting

- **제한**: 3 requests/second
- **대응**:
  - 배치 작업 시 요청 간 간격 두기
  - 필요 시 캐싱 구현
  - 불필요한 API 호출 최소화

### 대규모 프로젝트

- **작업 수 증가**: 페이지네이션 구현 필요
- **의존성 복잡도**: DAG 최적화 알고리즘
- **조회 성능**: 인덱싱 및 필터링 최적화

## 보안

### API 키 관리

- `.env` 파일은 절대 커밋하지 않음
- `.gitignore`에 `.env` 포함
- 환경 변수로만 API 키 전달

### 권한 관리

- Notion Integration은 필요한 최소 권한만 부여
- 워크스페이스별로 별도 Integration 사용 권장

## 모니터링 및 로깅

### 현재 구현

- CLI 출력을 통한 기본 로깅
- Notion 대시보드를 통한 진행 상황 추적

### 향후 개선 사항

- 구조화된 로깅 (Winston, Pino)
- 메트릭 수집 (작업 완료 시간, 병목 지점)
- 오류 추적 (Sentry)

## 테스트 전략

### 단위 테스트

- `TaskOrchestrator` 메서드
- `NotionIssueManager` CRUD 작업
- 템플릿 매칭 로직

### 통합 테스트

- Notion API 연동
- 전체 워크플로우 (요청 → 분해 → 동기화)

### E2E 테스트

- CLI 명령 실행
- Notion 상태 검증

---

자세한 구현 예제는 소스 코드를 참조하세요.
