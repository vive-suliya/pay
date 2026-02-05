# FittingMate 설정 가이드

이 문서는 FittingMate AI 팀 시스템을 처음 설정하는 방법을 단계별로 안내합니다.

## 📋 체크리스트

설정을 시작하기 전에 다음 항목을 준비하세요:

- [ ] Node.js 18 이상 설치
- [ ] pnpm 8 이상 설치
- [ ] Notion 계정
- [ ] Git 설치 (선택사항)

## 1단계: Node.js 및 pnpm 설치

### Node.js 설치

[Node.js 공식 웹사이트](https://nodejs.org/)에서 LTS 버전을 다운로드하여 설치합니다.

설치 확인:
```bash
node --version  # v18.0.0 이상
```

### pnpm 설치

```bash
npm install -g pnpm

# 설치 확인
pnpm --version  # 8.0.0 이상
```

## 2단계: 프로젝트 설정

### 저장소 클론 (또는 다운로드)

```bash
git clone <repository-url>
cd FittingMate
```

### 의존성 설치

```bash
pnpm install
```

이 명령은 모든 워크스페이스 패키지의 의존성을 자동으로 설치합니다.

## 3단계: Notion 설정

### 3.1 Notion Integration 생성

1. [Notion Integrations 페이지](https://www.notion.so/my-integrations) 접속
2. "+ New integration" 클릭
3. Integration 정보 입력:
   - Name: `FittingMate AI Team`
   - Associated workspace: 사용할 워크스페이스 선택
   - Capabilities: 모든 권한 활성화 (Read, Update, Insert)
4. "Submit" 클릭
5. **Internal Integration Token** 복사 (나중에 사용)

### 3.2 환경 변수 설정

프로젝트 루트에 `.env` 파일 생성:

```bash
cp .env.example .env
```

`.env` 파일 편집:

```env
# Notion API Configuration
NOTION_API_KEY=secret_your_integration_token_here
```

### 3.3 Notion 페이지 준비 (선택사항)

특정 페이지 내에 데이터베이스를 생성하려면:

1. Notion에서 새 페이지 생성
2. 페이지 우측 상단 "..." → "Add connections" 클릭
3. 생성한 Integration 선택
4. 페이지 URL에서 페이지 ID 복사:
   - URL: `https://notion.so/My-Page-abc123def456...`
   - ID: `abc123def456...` 부분

`.env` 파일에 추가:

```env
NOTION_PARENT_PAGE_ID=abc123def456...
```

이 단계를 건너뛰면 워크스페이스 루트에 생성됩니다.

## 4단계: Notion 워크스페이스 초기화

### 워크스페이스 초기화 실행

```bash
pnpm setup-notion
```

### 예상 출력

```
🚀 Starting Notion workspace setup...

📄 Creating dashboard page...
✅ Dashboard created: 12345678-1234-1234-1234-123456789012

📊 Creating database for 📋 기획 이슈...
✅ Database created for 기획 이슈: 23456789-2345-2345-2345-234567890123

📊 Creating database for 🎨 디자인 이슈...
✅ Database created for 디자인 이슈: 34567890-3456-3456-3456-345678901234

📊 Creating database for 💻 프론트엔드 이슈...
✅ Database created for 프론트엔드 이슈: 45678901-4567-4567-4567-456789012345

📊 Creating database for ⚙️ 백엔드 이슈...
✅ Database created for 백엔드 이슈: 56789012-5678-5678-5678-567890123456

📊 Creating database for 🤖 AI 이슈...
✅ Database created for AI 이슈: 67890123-6789-6789-6789-678901234567

✅ Workspace setup completed!

📋 Copy these IDs to your .env file:

NOTION_DASHBOARD_PAGE_ID=12345678-1234-1234-1234-123456789012
NOTION_DB_PM=23456789-2345-2345-2345-234567890123
NOTION_DB_DESIGNER=34567890-3456-3456-3456-345678901234
NOTION_DB_FRONTEND=45678901-4567-4567-4567-456789012345
NOTION_DB_BACKEND=56789012-5678-5678-5678-567890123456
NOTION_DB_AI=67890123-6789-6789-6789-678901234567

🔗 Dashboard URL: https://notion.so/12345678123412341234123456789012
```

### .env 파일 업데이트

출력된 데이터베이스 ID들을 `.env` 파일에 복사하여 붙여넣기:

```env
NOTION_API_KEY=secret_your_integration_token_here

NOTION_DASHBOARD_PAGE_ID=12345678-1234-1234-1234-123456789012
NOTION_DB_PM=23456789-2345-2345-2345-234567890123
NOTION_DB_DESIGNER=34567890-3456-3456-3456-345678901234
NOTION_DB_FRONTEND=45678901-4567-4567-4567-456789012345
NOTION_DB_BACKEND=56789012-5678-5678-5678-567890123456
NOTION_DB_AI=67890123-6789-6789-6789-678901234567
```

## 5단계: 설정 검증

### Notion 확인

1. 출력된 Dashboard URL 방문
2. 다음 요소 확인:
   - ✅ FittingMate 프로젝트 대시보드 페이지 존재
   - ✅ 5개의 데이터베이스 (PM, Designer, Frontend, Backend, AI)
   - ✅ 각 데이터베이스의 프로퍼티 확인

### CLI 테스트

테스트 기능 요청 생성:

```bash
pnpm ai-team request "테스트 기능" --priority low
```

예상 출력:

```
🚀 새로운 기능 요청 처리 중...

📋 작업 분해 중...

✅ 4개의 작업이 생성되었습니다:

1. 📋 [Product Manager] 테스트 기능 - 요구사항 분석
2. 🎨 [UI/UX Designer] 테스트 기능 - UI 설계
3. ⚙️ [Backend Developer] 테스트 기능 - API 개발
4. 💻 [Frontend Developer] 테스트 기능 - UI 구현

📤 Notion에 동기화 중...

✅ Notion 동기화 완료!
```

### Notion에서 작업 확인

Notion 대시보드로 돌아가서 각 데이터베이스에 작업이 생성되었는지 확인합니다.

## 6단계: 첫 번째 실제 작업

### 작업 요청

```bash
pnpm ai-team request "로그인 기능 개발" --priority high
```

### 다음 작업 확인

```bash
pnpm ai-team next
```

### 작업 시작

```bash
pnpm ai-team start <issue-id>
```

### Claude Code와 협업

Claude Code를 실행하고:

```
"PM 역할로 로그인 기능 요구사항 문서를 작성해줘"
```

### 작업 완료

```bash
pnpm ai-team complete <issue-id>
```

## 🔧 트러블슈팅

### 문제 1: "NOTION_API_KEY is required" 오류

**원인**: 환경 변수가 설정되지 않음

**해결**:
1. `.env` 파일이 프로젝트 루트에 존재하는지 확인
2. `NOTION_API_KEY` 값이 올바른지 확인
3. 값 앞에 공백이 없는지 확인

### 문제 2: "Database ID not found for agent" 오류

**원인**: 데이터베이스 ID가 설정되지 않음

**해결**:
1. `pnpm setup-notion` 재실행
2. 출력된 ID들을 `.env` 파일에 정확히 복사
3. pnpm 명령 재실행

### 문제 3: Notion API 오류 (401 Unauthorized)

**원인**: Integration 권한 문제

**해결**:
1. Notion에서 대시보드 페이지 열기
2. 우측 상단 "..." → "Add connections"
3. Integration 연결 확인
4. 각 데이터베이스에도 동일하게 연결

### 문제 4: pnpm 명령을 찾을 수 없음

**원인**: pnpm이 전역으로 설치되지 않음

**해결**:
```bash
npm install -g pnpm
```

## ✅ 설정 완료!

모든 단계를 완료했다면 FittingMate AI 팀 시스템을 사용할 준비가 되었습니다!

다음 단계:
1. [README.md](../README.md) - 사용 방법 및 워크플로우
2. [WORKFLOW_GUIDE.md](./WORKFLOW_GUIDE.md) - 상세한 워크플로우 가이드
3. [TEMPLATES.md](./TEMPLATES.md) - 템플릿 커스터마이징

---

문제가 해결되지 않으면 [GitHub Issues](https://github.com/your-repo/issues)에 문의해주세요.
