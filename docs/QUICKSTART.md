# 🚀 빠른 시작 가이드

FittingMate AI 팀 시스템을 5분 안에 시작하는 방법입니다.

## 1분: 설치

```bash
# 프로젝트 클론
git clone <repository-url>
cd FittingMate

# 의존성 설치
pnpm install
```

## 2분: Notion 설정

1. [Notion Integrations](https://www.notion.so/my-integrations)에서 Integration 생성
2. API 키 복사
3. `.env` 파일 생성:

```bash
# .env 파일 생성
cp .env.example .env

# .env 파일 편집 (API 키 입력)
NOTION_API_KEY=your_api_key_here
```

## 3분: 워크스페이스 초기화

```bash
pnpm setup-notion
```

출력된 데이터베이스 ID들을 `.env` 파일에 복사하세요.

## 4분: 첫 번째 작업 생성

```bash
pnpm ai-team request "로그인 기능 개발" --priority high
```

## 5분: 작업 시작!

```bash
# 다음 작업 확인
pnpm ai-team next

# 작업 시작
pnpm ai-team start <issue-id>

# Claude Code와 협업
"PM 역할로 로그인 기능 요구사항 문서를 작성해줘"
```

## 완료!

이제 FittingMate AI 팀 시스템을 사용할 준비가 되었습니다.

자세한 내용은 [README.md](../README.md)와 [SETUP_GUIDE.md](./SETUP_GUIDE.md)를 참조하세요.
