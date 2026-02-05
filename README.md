# FittingMate - AI Team Orchestration System

고객과 패션 전문가를 매칭하고 AI 가상 피팅을 제공하는 플랫폼 개발을 위한 AI 팀 오케스트레이션 시스템입니다.

## 🎯 프로젝트 개요

Claude Code를 활용하여 5개의 가상 AI 에이전트(기획자, 디자이너, 프론트엔드, 백엔드, AI 엔지니어)가 협업하는 자동화된 개발 시스템입니다.

### 핵심 컨셉

1. **Orchestrator**가 기능 요청을 분석하여 5개 역할별 작업으로 분해
2. Claude Code의 **Task 도구**로 각 작업을 생성하고 의존성 설정
3. **Notion API**를 통해 각 작업을 해당 역할의 이슈 DB에 자동 동기화
4. 사용자가 Claude Code와 대화하며 각 역할을 순차적으로 수행
5. 작업 완료 시 Notion 상태를 자동으로 업데이트

## 🤖 AI 에이전트 팀

| 역할 | 이모지 | 책임 |
|------|--------|------|
| Product Manager | 📋 | 요구사항 분석, 기능 명세, 우선순위 결정 |
| UI/UX Designer | 🎨 | 와이어프레임, UI 설계, 사용자 플로우 |
| Frontend Developer | 💻 | React 컴포넌트, API 연동, UI 구현 |
| Backend Developer | ⚙️ | Spring Boot API, 데이터베이스, 비즈니스 로직 |
| AI Engineer | 🤖 | AI 모델 개발, 학습, API 서비스 |

## 📁 프로젝트 구조

```
FittingMate/
├── packages/
│   ├── shared-types/          # 공통 TypeScript 타입 정의
│   └── notion-client/         # Notion API 클라이언트
│       ├── src/
│       │   ├── setup-workspace.ts   # 워크스페이스 초기화
│       │   ├── index.ts             # 이슈 관리 클라이언트
│       │   └── dashboard.ts         # 대시보드 관리
├── services/
│   ├── frontend/              # React 프론트엔드 (예정)
│   ├── backend/               # Spring Boot 백엔드 (예정)
│   └── ai-service/            # FastAPI AI 서비스 (예정)
├── scripts/
│   └── ai-agents/             # AI 팀 오케스트레이션
│       ├── orchestrator.ts    # 작업 분해 및 동기화
│       ├── cli.ts             # CLI 인터페이스
│       └── templates/         # 워크플로우 템플릿
└── docs/                      # 프로젝트 문서
```

## 🚀 시작하기

### 1. 사전 요구사항

- Node.js 18+
- pnpm 8+
- Notion 계정 및 API 키

### 2. 설치

```bash
# 저장소 클론
git clone <repository-url>
cd FittingMate

# 의존성 설치
pnpm install
```

### 3. Notion 설정

1. [Notion Integrations](https://www.notion.so/my-integrations)에서 새 Integration 생성
2. API 키 복사
3. `.env` 파일 생성:

```bash
cp .env.example .env
```

4. `.env` 파일에 API 키 입력:

```env
NOTION_API_KEY=your_notion_api_key_here
```

### 4. Notion 워크스페이스 초기화

```bash
pnpm setup-notion
```

이 명령은:
- FittingMate 프로젝트 대시보드 페이지 생성
- 5개의 이슈 데이터베이스 생성 (PM, Designer, Frontend, Backend, AI)
- 각 데이터베이스에 필요한 프로퍼티 설정

실행 후 출력되는 데이터베이스 ID들을 `.env` 파일에 추가하세요:

```env
NOTION_DASHBOARD_PAGE_ID=...
NOTION_DB_PM=...
NOTION_DB_DESIGNER=...
NOTION_DB_FRONTEND=...
NOTION_DB_BACKEND=...
NOTION_DB_AI=...
```

## 💻 사용 방법

### 새 기능 요청

```bash
# 기본 사용
pnpm ai-team request "로그인 기능 개발"

# 옵션 포함
pnpm ai-team request "가상 피팅 기능" \
  --priority high \
  --type feature \
  --description "사용자가 옷을 가상으로 입어볼 수 있는 기능"
```

시스템이 자동으로:
1. 요청을 5개 역할별 작업으로 분해
2. 각 작업 간 의존성 설정
3. Notion 데이터베이스에 이슈 생성

### 작업 목록 조회

```bash
# 전체 작업 조회
pnpm ai-team list

# 특정 에이전트의 작업만 조회
pnpm ai-team list --agent PM
pnpm ai-team list --agent Designer

# 상태별 필터링
pnpm ai-team list --status TODO
pnpm ai-team list --status "In Progress"
```

### 다음 작업 확인

```bash
pnpm ai-team next
```

의존성이 모두 완료되어 즉시 시작할 수 있는 작업 목록을 표시합니다.

### 작업 시작

```bash
pnpm ai-team start <issue-id>
```

작업을 "In Progress" 상태로 변경하고 상세 정보를 표시합니다.

### 작업 완료

```bash
pnpm ai-team complete <issue-id>
```

작업을 "Done" 상태로 변경합니다.

### 작업 상세 조회

```bash
pnpm ai-team show <issue-id>
```

## 📋 워크플로우 템플릿

시스템은 자주 사용되는 작업 패턴을 템플릿으로 제공합니다:

### 1. 새 페이지 개발 (`new-page.json`)

페이지/화면 개발 시 자동 적용됩니다.

**작업 순서:**
1. PM: 요구사항 정의
2. Designer: 와이어프레임 설계
3. Backend: API 엔드포인트 개발
4. Frontend: React 컴포넌트 개발

### 2. AI 기능 개발 (`ai-feature.json`)

AI/모델 관련 기능 개발 시 자동 적용됩니다.

**작업 순서:**
1. PM: AI 기능 요구사항 정의
2. AI: 모델 개발
3. Designer: AI 결과 UI 설계
4. Backend: AI 서비스 프록시 개발
5. Frontend: UI 통합

### 3. 버그 수정 (`bug-fix.json`)

버그 수정 시 자동 적용됩니다.

**작업 순서:**
1. PM: 버그 분석
2. Backend/Frontend: 버그 수정 (병렬)

## 🔄 개발 워크플로우 예시

### 시나리오: "회원가입 페이지" 개발

1. **기능 요청**
```bash
pnpm ai-team request "회원가입 페이지 개발" --priority high
```

2. **작업 확인**
```bash
pnpm ai-team list
```

출력:
```
📋 Product Manager (1개)
──────────────────────────────────────────────────
1. ⏳ [High] 회원가입 페이지 개발 - 요구사항 정의
   ID: abc123...
   URL: https://notion.so/abc123...

🎨 UI/UX Designer (1개)
──────────────────────────────────────────────────
1. ⏳ [High] 회원가입 페이지 개발 - UI 설계
   (의존성: PM 작업 완료 필요)

...
```

3. **PM 작업 시작**
```bash
pnpm ai-team start abc123...
```

4. **Claude Code와 작업**
```
사용자: "PM 역할로 회원가입 페이지 요구사항 문서 작성해줘"
Claude: [요구사항 문서 작성...]
```

5. **PM 작업 완료**
```bash
pnpm ai-team complete abc123...
```

6. **다음 작업 확인**
```bash
pnpm ai-team next
```

7. **Designer 작업 시작**
```bash
pnpm ai-team start def456...
```

8. **반복...**

## 📊 Notion 대시보드

Notion 대시보드에서 실시간으로 다음 정보를 확인할 수 있습니다:

- 📊 전체 진행 상황 (완료율)
- 👥 에이전트별 작업 현황
- 🚀 다음 실행 가능한 작업 목록
- ⚠️ 블록된 작업 (의존성 미완료)

## 🛠 기술 스택

### AI 팀 시스템
- **언어**: TypeScript (Node.js)
- **패키지 관리**: pnpm (워크스페이스)
- **Notion API**: @notionhq/client
- **CLI**: commander
- **Task 관리**: Claude Code Task 도구

### FittingMate 앱 (Phase 2 예정)
- **백엔드**: Java 17, Spring Boot 3.x, PostgreSQL
- **프론트엔드**: React 18, TypeScript, Vite, Zustand
- **AI**: Python 3.10+, FastAPI, PyTorch, OpenCV

## 📝 개발 계획

### ✅ Phase 1: AI 팀 시스템 구축 (완료)
- [x] 프로젝트 구조 생성
- [x] Notion 클라이언트 개발
- [x] 작업 오케스트레이터 개발
- [x] CLI 인터페이스 구현
- [x] 워크플로우 템플릿 작성

### 🚧 Phase 2: FittingMate 앱 개발 (예정)
- [ ] 프로젝트 초기화 (Spring Boot, React, FastAPI)
- [ ] 인증 시스템
- [ ] 사용자 관리
- [ ] 매칭 시스템
- [ ] 결제 시스템
- [ ] AI 가상 피팅

## 🤝 기여 가이드

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 라이선스

MIT License

## 📧 문의

프로젝트 관련 문의사항은 이슈를 등록해주세요.

---

**Made with ❤️ by FittingMate Team**