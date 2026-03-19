# FittingMate 플랫폼 아키텍처 설계

## 📋 프로젝트 개요

FittingMate는 **고객과 패션 전문가를 매칭**하여 **AI 기반 가상 피팅**을 제공하는 패션 플랫폼입니다.

### 핵심 기능

1. **매칭 시스템**: 고객과 패션 전문가(스타일리스트, 디자이너 등) 연결
2. **AI 가상 피팅**: 고객의 전신 사진에 맞춤형 옷을 가상으로 입혀주기
3. **스타일 추천**: 패션 전문가의 맞춤형 스타일링 서비스
4. **결제 시스템**: 고객 → 전문가 결제 + 플랫폼 수수료
5. **커뮤니티**: 스타일 공유, 리뷰, 포트폴리오

### 수익 모델

- 고객이 패션 전문가에게 상담/스타일링 요금 지불
- 플랫폼이 거래 수수료 (10-20%) 수취
- 프리미엄 전문가 구독 서비스 (추가 노출, 우선 매칭)

---

## 🏗️ 전체 시스템 아키텍처

```
┌─────────────────────────────────────────────────────────────────┐
│                          사용자 계층                             │
├──────────────────────┬──────────────────────┬───────────────────┤
│   고객 (Customer)    │  패션 전문가 (Expert) │  관리자 (Admin)   │
│   - 스타일 상담      │  - 상담 제공          │  - 플랫폼 관리    │
│   - AI 가상 피팅     │  - 포트폴리오 관리    │  - 수수료 설정    │
│   - 결제             │  - 수익 관리          │  - 통계           │
└──────────────────────┴──────────────────────┴───────────────────┘
                              │
                              │ HTTPS / WebSocket
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                       프론트엔드 (Web/Mobile)                    │
│  React 18 + TypeScript + Vite + TailwindCSS                     │
│  ┌──────────────┬──────────────┬──────────────┬──────────────┐  │
│  │  랜딩/검색   │  매칭 화면   │  AI 피팅     │  마이페이지  │  │
│  │  - 전문가 검색│  - 채팅      │  - 사진 업로드│  - 주문내역  │  │
│  │  - 카테고리   │  - 예약      │  - 결과 확인 │  - 리뷰      │  │
│  └──────────────┴──────────────┴──────────────┴──────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │ REST API / GraphQL / WebSocket
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API Gateway (BFF)                           │
│  - 인증/인가 (JWT)                                               │
│  - Rate Limiting                                                 │
│  - Load Balancing                                                │
└────────────┬───────────────┬────────────────┬────────────────────┘
             │               │                │
    ┌────────▼─────┐  ┌─────▼──────┐  ┌──────▼──────┐
    │   Backend    │  │ AI Service  │  │  Payment    │
    │   (NestJS)   │  │  (FastAPI)  │  │  Service    │
    └──────┬───────┘  └─────┬──────┘  └──────┬──────┘
           │                │                │
           ▼                ▼                ▼
┌──────────────────────────────────────────────────────────────┐
│                        데이터 계층                            │
├───────────────┬──────────────────┬────────────────┬──────────┤
│  PostgreSQL   │  Redis           │  S3/Cloud      │  Vector  │
│  - 사용자     │  - 세션          │  Storage       │  DB      │
│  - 매칭       │  - 캐싱          │  - 이미지      │  - 임베딩│
│  - 결제       │  - 실시간 알림   │  - AI 결과     │  - 검색  │
└───────────────┴──────────────────┴────────────────┴──────────┘
```

---

## 🛠️ 기술 스택

### 프론트엔드

```typescript
{
  "framework": "React 18",
  "language": "TypeScript 5.x",
  "buildTool": "Vite 5.x",
  "styling": "TailwindCSS 3.x + HeadlessUI",
  "stateManagement": "Zustand + React Query",
  "routing": "React Router v6",
  "forms": "React Hook Form + Zod",
  "ui": "Radix UI + Framer Motion",
  "imageProcessing": "react-image-crop, react-dropzone",
  "realtime": "Socket.io-client",
  "testing": "Vitest + React Testing Library + Playwright"
}
```

**디자인 시스템** (무신사 스타일):
- Clean & Minimal 디자인
- 큰 상품 이미지 중심
- 깔끔한 타이포그래피
- 그리드 레이아웃
- Sticky 헤더/네비게이션
- 무한 스크롤

### 백엔드

```typescript
{
  "framework": "NestJS 10.x",
  "language": "TypeScript 5.x",
  "runtime": "Node.js 20 LTS",
  "orm": "Prisma 5.x",
  "validation": "class-validator + class-transformer",
  "authentication": "Passport + JWT",
  "websocket": "Socket.io",
  "payment": "Toss Payments / Stripe",
  "fileUpload": "multer + sharp (이미지 최적화)",
  "queue": "BullMQ (Redis 기반)",
  "logging": "Winston + Pino",
  "testing": "Jest + Supertest"
}
```

### 데이터베이스

```yaml
Primary DB:
  - PostgreSQL 15+
  - 관계형 데이터 (사용자, 매칭, 주문, 리뷰)
  - JSONB 컬럼 (유연한 메타데이터)

Cache & Session:
  - Redis 7+
  - 세션 저장소
  - API 응답 캐싱
  - Real-time 데이터 (온라인 상태, 알림)
  - Message Queue

File Storage:
  - AWS S3 / Google Cloud Storage
  - 사용자 프로필 이미지
  - AI 피팅 결과 이미지
  - 전문가 포트폴리오

Vector Database:
  - Pinecone / Weaviate / Qdrant
  - 스타일 임베딩 저장
  - 유사 스타일 검색
  - 추천 시스템
```

### AI 서비스

```python
{
  "framework": "FastAPI 0.110+",
  "language": "Python 3.11+",
  "ml_framework": "PyTorch 2.x",
  "image_processing": "OpenCV, Pillow",
  "deployment": "Ray Serve / TorchServe",
  "gpu": "CUDA 12.x (NVIDIA T4/A10G 이상)",
  "monitoring": "MLflow + Weights & Biases"
}
```

---

## 🤖 AI 가상 피팅 기술 스택

### 1. Virtual Try-On 모델

#### 추천 모델: **HR-VITON** (High-Resolution Virtual Try-On)

```yaml
모델: HR-VITON / VITON-HD
논문: "High-Resolution Virtual Try-On with Misalignment and Occlusion-Handled Conditions"
장점:
  - 고해상도 (512x512, 1024x1024)
  - 실시간 처리 가능 (GPU 환경)
  - 옷의 질감, 주름 보존
  - 신체 가림 처리

구현:
  - PyTorch 구현체 사용
  - Pre-trained 모델 fine-tuning
  - 한국인 체형 데이터셋으로 추가 학습
```

#### 대안: **Stable Diffusion + ControlNet**

```yaml
모델: Stable Diffusion 2.1 + ControlNet (Fashion)
장점:
  - 최신 Diffusion 기술
  - 더 자연스러운 결과
  - 프롬프트로 스타일 조정 가능
  - 다양한 각도/포즈 생성

구현:
  - Hugging Face Diffusers 라이브러리
  - LoRA fine-tuning (빠른 학습)
  - Fashion 도메인 ControlNet 활용
```

### 2. 사전 처리 (Pre-processing)

```python
pipeline = {
    "1. 인물 검출": {
        "모델": "YOLOv8 / MediaPipe",
        "목적": "전신 사진에서 인물 영역 추출"
    },
    "2. 포즈 추정": {
        "모델": "OpenPose / MMPose",
        "목적": "신체 키포인트 (어깨, 팔꿈치, 손목 등)"
    },
    "3. 신체 세그멘테이션": {
        "모델": "Segment Anything Model (SAM) / U-Net",
        "목적": "신체 부위별 마스크 생성"
    },
    "4. 의류 파싱": {
        "모델": "SCHP (Self-Correction Human Parsing)",
        "목적": "기존 옷 영역 분리"
    }
}
```

### 3. 가상 피팅 파이프라인

```
사용자 사진 입력
    │
    ▼
[1] 인물 검출 & 크롭
    │
    ▼
[2] 포즈 추정 (OpenPose)
    │ - 18개 키포인트 추출
    │ - 골격 구조 파악
    ▼
[3] 신체 세그멘테이션 (SAM)
    │ - 팔, 다리, 몸통 분리
    │ - 배경 제거
    ▼
[4] 의류 파싱 (SCHP)
    │ - 기존 옷 영역 마스크
    │
    ▼
[5] Virtual Try-On (HR-VITON)
    │ - 입력: 사용자 사진 + 의류 이미지 + 포즈 + 마스크
    │ - 출력: 가상 피팅 결과
    ▼
[6] 후처리 (Post-processing)
    │ - 이미지 보정 (색감, 명도)
    │ - 배경 합성
    ▼
최종 결과 이미지
```

### 4. 모델 최적화

```yaml
추론 속도 최적화:
  - ONNX Runtime 변환
  - TensorRT 최적화 (NVIDIA GPU)
  - Quantization (INT8)
  - 모델 경량화 (Pruning, Distillation)

목표 성능:
  - 단일 이미지 처리: < 3초 (GPU)
  - 배치 처리: 10장/분
  - GPU 메모리: < 8GB (T4)
```

### 5. AI 서비스 API 설계

```python
# FastAPI 엔드포인트
POST /api/v1/virtual-tryon
{
  "user_image_url": "https://...",      # 사용자 전신 사진
  "garment_image_url": "https://...",   # 의류 이미지
  "garment_type": "top",                 # top, bottom, dress
  "options": {
    "background": "keep",               # keep, remove, custom
    "quality": "high",                  # low, medium, high
    "pose_correction": true             # 포즈 자동 보정
  }
}

Response:
{
  "result_image_url": "https://...",
  "processing_time": 2.8,
  "confidence": 0.92,
  "pose_keypoints": [...],
  "metadata": {
    "model_version": "hr-viton-v2",
    "resolution": "1024x1024"
  }
}
```

---

## 📊 데이터베이스 스키마

### ERD (주요 테이블)

```sql
-- 사용자 테이블
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  user_type VARCHAR(20) NOT NULL, -- 'customer', 'expert', 'admin'
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  profile_image_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 패션 전문가 프로필
CREATE TABLE expert_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  bio TEXT,
  specialties TEXT[], -- ['캐주얼', '비즈니스', '스트릿']
  years_experience INTEGER,
  rating DECIMAL(3,2) DEFAULT 0.0,
  review_count INTEGER DEFAULT 0,
  hourly_rate INTEGER, -- 시간당 상담 요금
  portfolio_images TEXT[], -- 포트폴리오 이미지 URL 배열
  is_verified BOOLEAN DEFAULT FALSE,
  status VARCHAR(20) DEFAULT 'active', -- 'active', 'inactive', 'suspended'
  created_at TIMESTAMP DEFAULT NOW()
);

-- 고객 프로필
CREATE TABLE customer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  gender VARCHAR(10),
  birth_year INTEGER,
  height INTEGER,
  weight INTEGER,
  body_type VARCHAR(20), -- '슬림', '보통', '통통'
  style_preferences TEXT[], -- ['미니멀', '캐주얼', '스트릿']
  body_image_url TEXT, -- AI 피팅용 전신 사진
  created_at TIMESTAMP DEFAULT NOW()
);

-- 매칭/상담 예약
CREATE TABLE consultations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES users(id),
  expert_id UUID REFERENCES users(id),
  status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'confirmed', 'completed', 'cancelled'
  consultation_type VARCHAR(20), -- 'chat', 'video', 'ai_fitting'
  scheduled_at TIMESTAMP,
  duration_minutes INTEGER DEFAULT 60,
  price INTEGER NOT NULL,
  platform_fee INTEGER NOT NULL, -- 플랫폼 수수료
  message TEXT, -- 고객의 요청사항
  created_at TIMESTAMP DEFAULT NOW()
);

-- AI 가상 피팅 결과
CREATE TABLE virtual_fittings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  consultation_id UUID REFERENCES consultations(id),
  user_image_url TEXT NOT NULL,
  garment_image_url TEXT NOT NULL,
  result_image_url TEXT NOT NULL,
  garment_type VARCHAR(20), -- 'top', 'bottom', 'dress'
  processing_time DECIMAL(5,2),
  model_version VARCHAR(50),
  metadata JSONB, -- 포즈 키포인트 등
  created_at TIMESTAMP DEFAULT NOW()
);

-- 결제 내역
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consultation_id UUID REFERENCES consultations(id),
  customer_id UUID REFERENCES users(id),
  expert_id UUID REFERENCES users(id),
  amount INTEGER NOT NULL,
  platform_fee INTEGER NOT NULL,
  payment_method VARCHAR(50), -- 'card', 'bank_transfer', 'toss'
  payment_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'refunded'
  transaction_id VARCHAR(255),
  paid_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 리뷰
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consultation_id UUID REFERENCES consultations(id),
  customer_id UUID REFERENCES users(id),
  expert_id UUID REFERENCES users(id),
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  images TEXT[], -- 리뷰 이미지
  created_at TIMESTAMP DEFAULT NOW()
);

-- 채팅 메시지
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consultation_id UUID REFERENCES consultations(id),
  sender_id UUID REFERENCES users(id),
  message TEXT NOT NULL,
  message_type VARCHAR(20) DEFAULT 'text', -- 'text', 'image', 'ai_fitting'
  attachments JSONB,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 인덱스
CREATE INDEX idx_consultations_customer ON consultations(customer_id);
CREATE INDEX idx_consultations_expert ON consultations(expert_id);
CREATE INDEX idx_consultations_status ON consultations(status);
CREATE INDEX idx_virtual_fittings_user ON virtual_fittings(user_id);
CREATE INDEX idx_payments_status ON payments(payment_status);
CREATE INDEX idx_chat_messages_consultation ON chat_messages(consultation_id);
```

---

## 🔐 인증 및 보안

### 인증 플로우

```
1. 회원가입/로그인
   - JWT Access Token (15분) + Refresh Token (7일)
   - HttpOnly Cookie (XSS 방지)
   - CSRF Token

2. 소셜 로그인
   - Google OAuth 2.0
   - Kakao Login
   - Naver Login

3. 2단계 인증 (선택)
   - SMS OTP
   - TOTP (Google Authenticator)
```

### 보안 정책

```yaml
API 보안:
  - Rate Limiting (1분당 60 요청)
  - CORS 설정 (화이트리스트)
  - Helmet.js (보안 헤더)
  - Input Validation (class-validator)

데이터 보안:
  - 비밀번호: bcrypt (saltRounds: 12)
  - 개인정보: AES-256 암호화
  - HTTPS 강제 (HSTS)
  - SQL Injection 방지 (Prisma ORM)

파일 업로드:
  - 파일 타입 검증 (이미지만 허용)
  - 파일 크기 제한 (10MB)
  - 바이러스 스캔 (ClamAV)
  - S3 Pre-signed URL 사용
```

---

## 🚀 배포 아키텍처

### 개발 환경 (Docker Compose)

```yaml
services:
  frontend:
    image: node:20-alpine
    ports: ["3000:3000"]
    volumes: ["./services/frontend:/app"]

  backend:
    image: node:20-alpine
    ports: ["4000:4000"]
    depends_on: [postgres, redis]

  ai-service:
    image: python:3.11
    ports: ["8000:8000"]
    volumes: ["./services/ai-service:/app"]
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: 1
              capabilities: [gpu]

  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: fittingmate
      POSTGRES_USER: admin
      POSTGRES_PASSWORD: secret
    ports: ["5432:5432"]
    volumes: ["postgres_data:/var/lib/postgresql/data"]

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]

  minio: # S3 호환 로컬 스토리지
    image: minio/minio
    ports: ["9000:9000", "9001:9001"]
    command: server /data --console-address ":9001"
```

### 프로덕션 환경 (Kubernetes)

```yaml
아키텍처:
  - AWS EKS / GKE
  - Multi-AZ 배포 (고가용성)
  - Auto Scaling (HPA, VPA)
  - Load Balancer (ALB / NGINX Ingress)

서비스별 스케일링:
  - Frontend: 3 replicas (min), 10 (max)
  - Backend: 3 replicas (min), 20 (max)
  - AI Service: 2 replicas (GPU 인스턴스)

데이터베이스:
  - RDS PostgreSQL (Multi-AZ)
  - ElastiCache Redis (Cluster Mode)
  - S3 (Standard + Glacier 아카이빙)

모니터링:
  - Prometheus + Grafana (메트릭)
  - ELK Stack (로그)
  - Sentry (에러 추적)
  - DataDog / New Relic (APM)

CI/CD:
  - GitHub Actions
  - ArgoCD (GitOps)
  - Helm Charts
```

---

## 📈 성능 목표

### 응답 시간

```yaml
페이지 로딩:
  - 초기 로딩: < 2초 (LCP)
  - 인터랙션: < 100ms (FID)
  - 레이아웃 안정성: < 0.1 (CLS)

API 응답:
  - 단순 조회: < 200ms
  - 복잡 쿼리: < 500ms
  - 파일 업로드: < 3초

AI 처리:
  - 가상 피팅: < 5초
  - 배치 처리: 10장/분
```

### 동시 접속

```yaml
목표:
  - 일일 활성 사용자 (DAU): 10,000+
  - 동시 접속자: 1,000+
  - Peak TPS: 500 req/sec

캐싱 전략:
  - Redis 캐싱 (조회 API)
  - CDN 캐싱 (정적 리소스)
  - Service Worker (PWA)
```

---

## 📱 추가 기능 로드맵

### Phase 1: MVP (3개월)
- ✅ 기본 회원가입/로그인
- ✅ 전문가 프로필 & 포트폴리오
- ✅ 매칭 & 채팅
- ✅ AI 가상 피팅 (기본)
- ✅ 결제 시스템

### Phase 2: 고도화 (6개월)
- 📱 모바일 앱 (React Native)
- 🎥 화상 상담 (WebRTC)
- 🤖 AI 스타일 추천 (개인화)
- 📊 전문가 대시보드 (수익 분석)
- 🏆 레벨/뱃지 시스템

### Phase 3: 확장 (12개월)
- 🛍️ 쇼핑몰 연동 (무신사, W컨셉 등)
- 🌍 글로벌 진출 (다국어)
- 🎨 AR 피팅 (모바일 AR)
- 🤝 B2B 서비스 (브랜드 입점)
- 📈 마케팅 자동화

---

## 💰 예상 비용 (월간)

### 개발 환경
- AWS EC2: ~$100
- AWS RDS: ~$50
- AWS S3: ~$20
- **총**: ~$170/월

### 프로덕션 (DAU 10,000 기준)
- Compute (EKS): ~$500
- Database (RDS): ~$300
- Storage (S3): ~$200
- CDN (CloudFront): ~$150
- AI GPU (AI Service): ~$800
- Monitoring: ~$100
- **총**: ~$2,050/월

### 트래픽 증가 시 (DAU 100,000)
- 예상 비용: ~$8,000/월
- 스케일링: Auto Scaling + Spot Instances

---

## 🎯 다음 단계

1. **프로젝트 초기화**
   ```bash
   # Frontend
   cd services/frontend
   pnpm create vite@latest . --template react-ts
   pnpm add @tanstack/react-query zustand react-router-dom

   # Backend
   cd services/backend
   npm init -y
   npx nest new .
   pnpm add @prisma/client prisma

   # AI Service
   cd services/ai-service
   poetry init
   poetry add fastapi uvicorn torch torchvision
   ```

2. **Notion 작업 생성**
   ```bash
   pnpm ai-team request "프로젝트 초기 설정 및 개발 환경 구축"
   ```

3. **개발 시작**
   - PM: 상세 요구사항 정의
   - Designer: 와이어프레임 작성
   - Backend: API 명세서 작성
   - Frontend: 컴포넌트 구조 설계
   - AI: 모델 리서치 및 PoC

---

**작성일**: 2026-02-26
**버전**: 1.0.0
**작성자**: FittingMate Team
