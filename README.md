# FittingMate: AI Virtual Try-On Platform

FittingMate는 현존 최고 수준의 가상 피팅 AI 모델인 **Fashn.ai (IDM-VTON v1.6)** 기반으로 웹상에서 옷을 가상으로 입어볼 수 있게 해주는 고품질 AI 피팅 서비스입니다.

![FittingMate UI Preview](https://via.placeholder.com/800x400?text=FittingMate+AI+Virtual+Try-On)

## ✨ 주요 기능
- **고해상도 AI 가상 피팅 (IDM-VTON v1.6)**: 사용자 전신 사진에 상의, 하의, 아우터, 신발 등 여러 장의 옷을 완벽하게 합성
- **멀티 슬롯 순차 피팅 체인**: 사용자가 상의와 하의를 동시 선택하면, AI가 상의 피팅 결과를 하의 피팅 사진의 원본으로 사용하는 순차 렌더링 파이프라인 적용
- **다이렉트 이미지 업로드**: 홈페이지 내 상품뿐 아니라 사용자가 직접 가져온 옷 이미지로 피팅 가능
- **프리미엄 미니멀리스트 UI**: 쇼핑에 집중할 수 있는 깔끔한 3-Column AI 피팅 레이아웃

---

## 🏗️ 시스템 아키텍처

서비스는 3개의 마이크로서비스로 구성된 Monorepo 구조입니다.

### 1. Frontend (`/services/frontend`)
- **기술 스택**: Vite, React 18, TypeScript, Framer Motion, Tailwind CSS
- **주요 역할**: 사용자 사진 업로드, 멀티 슬롯 의류 선택, AI 피팅 결과 실시간 렌더링
- **포트**: `5173`

### 2. Backend API (`/services/backend`)
- **기술 스택**: Node.js, NestJS, Prisma ORM, PostgreSQL
- **주요 역할**: 프론트엔드의 피팅 요청을 AI Service 모델로 릴레이, 회원가입/로그인 등 비즈니스 로직 처리
- **포트**: `3001`

### 3. AI Service (`/services/ai-service`)
- **기술 스택**: Python 3.12, FastAPI, Httpx (Async)
- **주요 역할**: 
  - Fashn.ai REST API와 비동기 통신 (요청 송신 및 상태 폴링)
  - Base64 기반 이미지 전처리 송수신 및 CDN URL 직접 반환 라우팅
- **포트**: `8001`

---

## 🚀 로컬 개발 셋업 (How to Run)

본 프로젝트는 `pnpm` workspace 기반입니다. 루트에서 한 번의 명령어로 모든 서비스를 가동합니다.

### 1. 환경 변수 설정
`services/ai-service/.env` 파일을 만들고 Fashn API 키를 기입합니다.
```env
# services/ai-service/.env
FASHN_API_KEY=your_fashn_api_key_here
```

### 2. 패키지 설치
```bash
corepack enable
pnpm install
```

### 3. 실행
```bash
pnpm dev
```
위 명령어를 실행하면 다음 3개의 서비스가 동시에 시작됩니다:
1. **Frontend**: `http://localhost:5173`
2. **Backend**: `http://127.0.0.1:3001`
3. **AI Service**: `http://127.0.0.1:8001` (Windows 소켓 오류 대응 완비)

---

## 🔄 AI 피팅 파이프라인 프로세스

1. 프론트엔드에서 `(원본 사진, 의류 사진, 부위 카테고리)`를 백엔드(`:3001`)로 전송
2. 백엔드는 이를 AI 서비스(`:8001`)로 프록시
3. AI 서비스는 FastAPI의 `tempfile`로 이미지를 임시 버퍼링한 후 base64로 인코딩하여 `api.fashn.ai/v1/run`을 호출
4. 리턴된 `prediction_id`를 기반으로 결과가 나올 때까지 3초 간격으로 `status` Endpoint 비동기 폴링 
5. 합성이 완료되면 생성된 CDN Result URL을 최종적으로 프론트엔드로 전달
6. 다중 옷(상의+하의) 피팅의 경우, 1~5 과정이 완료된 후 그 결과 이미지를 새 `원본 사진`으로 지정하고 파이프라인을 재귀 실행

---

## 🗑️ 레거시 정리 안내
과거 로컬 GPU 자원 한계와 환경 이슈로 적용 실패했던 HuggingFace, IDM-VTON 로컬 모델 관련 파일(`checkpoints/`, `models/`, OpenCV 전처리 코드 및 `__pycache__`)과 무관했던 Notion 오케스트레이션 도구들은 현재 v2.0 아키텍처 도입에 따라 전부 Clean-up 처리 되었습니다.