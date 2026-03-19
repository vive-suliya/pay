# FittingMate API 명세서

## 📋 개요

FittingMate 플랫폼의 RESTful API 명세서입니다.

### Base URL

```
개발: http://localhost:4000/api/v1
프로덕션: https://api.fittingmate.com/api/v1
```

### 인증 방식

```http
Authorization: Bearer {JWT_TOKEN}
```

### 공통 응답 형식

#### 성공 응답

```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "timestamp": "2026-02-26T10:30:00Z",
    "requestId": "uuid-string"
  }
}
```

#### 에러 응답

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "에러 메시지",
    "details": { ... }
  },
  "meta": {
    "timestamp": "2026-02-26T10:30:00Z",
    "requestId": "uuid-string"
  }
}
```

---

## 🔐 인증 (Authentication)

### 1. 회원가입

```http
POST /auth/signup
```

**Request Body**

```json
{
  "email": "user@example.com",
  "password": "password123!",
  "name": "홍길동",
  "phone": "010-1234-5678",
  "userType": "customer",  // "customer" | "expert"
  "agreeTerms": true,
  "agreePrivacy": true
}
```

**Response**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "홍길동",
      "userType": "customer",
      "createdAt": "2026-02-26T10:30:00Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### 2. 로그인

```http
POST /auth/login
```

**Request Body**

```json
{
  "email": "user@example.com",
  "password": "password123!"
}
```

**Response**

```json
{
  "success": true,
  "data": {
    "user": { ... },
    "accessToken": "...",
    "refreshToken": "..."
  }
}
```

### 3. 토큰 갱신

```http
POST /auth/refresh
```

**Request Body**

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response**

```json
{
  "success": true,
  "data": {
    "accessToken": "new_access_token",
    "refreshToken": "new_refresh_token"
  }
}
```

### 4. 로그아웃

```http
POST /auth/logout
```

**Headers**

```
Authorization: Bearer {accessToken}
```

**Response**

```json
{
  "success": true,
  "data": {
    "message": "로그아웃되었습니다."
  }
}
```

### 5. 소셜 로그인

```http
GET /auth/social/{provider}
```

**Parameters**
- `provider`: `google` | `kakao` | `naver`

**Response**: OAuth 리다이렉트

---

## 👤 사용자 (Users)

### 1. 내 프로필 조회

```http
GET /users/me
```

**Response**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "홍길동",
    "phone": "010-1234-5678",
    "userType": "customer",
    "profileImage": "https://cdn.fittingmate.com/...",
    "profile": {
      // customerProfile 또는 expertProfile
    },
    "createdAt": "2026-01-15T10:00:00Z"
  }
}
```

### 2. 프로필 수정

```http
PATCH /users/me
```

**Request Body**

```json
{
  "name": "홍길동",
  "phone": "010-1234-5678",
  "profileImage": "https://..."
}
```

### 3. 프로필 이미지 업로드

```http
POST /users/me/profile-image
Content-Type: multipart/form-data
```

**Request Body**

```
file: (binary)
```

**Response**

```json
{
  "success": true,
  "data": {
    "imageUrl": "https://cdn.fittingmate.com/profiles/uuid.jpg"
  }
}
```

---

## 👔 고객 프로필 (Customer Profile)

### 1. 고객 프로필 조회

```http
GET /customers/me/profile
```

**Response**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "userId": "uuid",
    "gender": "male",
    "birthYear": 1990,
    "height": 175,
    "weight": 70,
    "bodyType": "normal",
    "stylePreferences": ["캐주얼", "미니멀", "스트릿"],
    "bodyImageUrl": "https://...",
    "createdAt": "2026-01-15T10:00:00Z"
  }
}
```

### 2. 고객 프로필 수정

```http
PATCH /customers/me/profile
```

**Request Body**

```json
{
  "gender": "male",
  "birthYear": 1990,
  "height": 175,
  "weight": 70,
  "bodyType": "normal",
  "stylePreferences": ["캐주얼", "미니멀"]
}
```

### 3. 전신 사진 업로드 (AI 피팅용)

```http
POST /customers/me/body-image
Content-Type: multipart/form-data
```

**Request Body**

```
file: (binary)
```

**Response**

```json
{
  "success": true,
  "data": {
    "bodyImageUrl": "https://cdn.fittingmate.com/body-images/uuid.jpg",
    "poseDetected": true,
    "keypoints": [...]
  }
}
```

---

## 🎨 전문가 프로필 (Expert Profile)

### 1. 전문가 목록 조회

```http
GET /experts?page=1&limit=20&specialty=캐주얼&minRating=4.0&sortBy=rating
```

**Query Parameters**
- `page`: 페이지 번호 (default: 1)
- `limit`: 페이지당 개수 (default: 20)
- `specialty`: 전문 분야 필터
- `minRating`: 최소 평점
- `sortBy`: 정렬 기준 (`rating` | `reviewCount` | `hourlyRate`)

**Response**

```json
{
  "success": true,
  "data": {
    "experts": [
      {
        "id": "uuid",
        "user": {
          "name": "김스타일리스트",
          "profileImage": "https://..."
        },
        "bio": "10년 경력의 스타일리스트입니다.",
        "specialties": ["캐주얼", "비즈니스"],
        "yearsExperience": 10,
        "rating": 4.8,
        "reviewCount": 245,
        "hourlyRate": 50000,
        "isVerified": true,
        "portfolioImages": ["https://...", "https://..."]
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "totalPages": 8
    }
  }
}
```

### 2. 전문가 상세 조회

```http
GET /experts/{expertId}
```

**Response**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "user": {
      "name": "김스타일리스트",
      "profileImage": "https://..."
    },
    "bio": "10년 경력의 스타일리스트입니다.",
    "specialties": ["캐주얼", "비즈니스"],
    "yearsExperience": 10,
    "rating": 4.8,
    "reviewCount": 245,
    "hourlyRate": 50000,
    "isVerified": true,
    "portfolioImages": ["https://...", "https://..."],
    "recentReviews": [
      {
        "id": "uuid",
        "customer": { "name": "홍길동" },
        "rating": 5,
        "comment": "정말 만족스러운 상담이었습니다!",
        "createdAt": "2026-02-20T14:00:00Z"
      }
    ]
  }
}
```

### 3. 내 전문가 프로필 수정

```http
PATCH /experts/me/profile
```

**Request Body**

```json
{
  "bio": "10년 경력의 스타일리스트입니다.",
  "specialties": ["캐주얼", "비즈니스"],
  "yearsExperience": 10,
  "hourlyRate": 50000
}
```

### 4. 포트폴리오 이미지 업로드

```http
POST /experts/me/portfolio
Content-Type: multipart/form-data
```

**Request Body**

```
files: (binary[])
```

**Response**

```json
{
  "success": true,
  "data": {
    "portfolioImages": [
      "https://cdn.fittingmate.com/portfolio/uuid-1.jpg",
      "https://cdn.fittingmate.com/portfolio/uuid-2.jpg"
    ]
  }
}
```

---

## 🤝 상담/매칭 (Consultations)

### 1. 상담 요청 생성

```http
POST /consultations
```

**Request Body**

```json
{
  "expertId": "uuid",
  "consultationType": "chat",  // "chat" | "video" | "ai_fitting"
  "scheduledAt": "2026-03-01T14:00:00Z",
  "durationMinutes": 60,
  "message": "비즈니스 캐주얼 스타일 상담 부탁드립니다."
}
```

**Response**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "customerId": "uuid",
    "expertId": "uuid",
    "status": "pending",
    "consultationType": "chat",
    "scheduledAt": "2026-03-01T14:00:00Z",
    "durationMinutes": 60,
    "price": 50000,
    "platformFee": 5000,
    "message": "비즈니스 캐주얼 스타일 상담 부탁드립니다.",
    "createdAt": "2026-02-26T10:30:00Z"
  }
}
```

### 2. 내 상담 목록 조회

```http
GET /consultations/me?status=pending&page=1&limit=20
```

**Query Parameters**
- `status`: `pending` | `confirmed` | `completed` | `cancelled`
- `role`: `customer` | `expert` (현재 사용자 역할)

**Response**

```json
{
  "success": true,
  "data": {
    "consultations": [
      {
        "id": "uuid",
        "customer": {
          "name": "홍길동",
          "profileImage": "https://..."
        },
        "expert": {
          "name": "김스타일리스트",
          "profileImage": "https://..."
        },
        "status": "confirmed",
        "consultationType": "chat",
        "scheduledAt": "2026-03-01T14:00:00Z",
        "price": 50000,
        "createdAt": "2026-02-26T10:30:00Z"
      }
    ],
    "pagination": { ... }
  }
}
```

### 3. 상담 상세 조회

```http
GET /consultations/{consultationId}
```

**Response**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "customer": { ... },
    "expert": { ... },
    "status": "confirmed",
    "consultationType": "chat",
    "scheduledAt": "2026-03-01T14:00:00Z",
    "durationMinutes": 60,
    "price": 50000,
    "platformFee": 5000,
    "message": "...",
    "payment": {
      "id": "uuid",
      "status": "completed",
      "paidAt": "2026-02-26T10:35:00Z"
    },
    "chatRoomId": "uuid",
    "createdAt": "2026-02-26T10:30:00Z"
  }
}
```

### 4. 상담 수락/거절 (전문가)

```http
PATCH /consultations/{consultationId}/status
```

**Request Body**

```json
{
  "status": "confirmed",  // "confirmed" | "cancelled"
  "reason": "일정이 맞지 않습니다." // status가 "cancelled"인 경우
}
```

### 5. 상담 완료

```http
POST /consultations/{consultationId}/complete
```

**Response**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "completed",
    "completedAt": "2026-03-01T15:00:00Z"
  }
}
```

---

## 💬 채팅 (Chat)

### 1. 채팅방 메시지 조회

```http
GET /chat/rooms/{roomId}/messages?page=1&limit=50
```

**Response**

```json
{
  "success": true,
  "data": {
    "messages": [
      {
        "id": "uuid",
        "senderId": "uuid",
        "sender": {
          "name": "홍길동",
          "profileImage": "https://..."
        },
        "message": "안녕하세요!",
        "messageType": "text",
        "attachments": null,
        "isRead": true,
        "createdAt": "2026-02-26T10:30:00Z"
      }
    ],
    "pagination": { ... }
  }
}
```

### 2. 메시지 전송

```http
POST /chat/rooms/{roomId}/messages
```

**Request Body**

```json
{
  "message": "안녕하세요!",
  "messageType": "text"  // "text" | "image" | "ai_fitting"
}
```

### 3. 이미지 메시지 전송

```http
POST /chat/rooms/{roomId}/messages/image
Content-Type: multipart/form-data
```

**Request Body**

```
file: (binary)
caption: "이 스타일은 어떤가요?"
```

### 4. 메시지 읽음 처리

```http
POST /chat/rooms/{roomId}/messages/read
```

**Request Body**

```json
{
  "messageIds": ["uuid1", "uuid2", "uuid3"]
}
```

---

## 🤖 AI 가상 피팅 (Virtual Try-On)

### 1. 가상 피팅 요청

```http
POST /virtual-tryon
Content-Type: multipart/form-data
```

**Request Body**

```
userImage: (binary)
garmentImage: (binary)
garmentType: "top"  // "top" | "bottom" | "dress"
background: "keep"  // "keep" | "remove" | "custom"
quality: "high"     // "low" | "medium" | "high"
```

**Response**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "resultImageUrl": "https://cdn.fittingmate.com/tryon-results/uuid.jpg",
    "processingTime": 2.8,
    "confidence": 0.92,
    "metadata": {
      "modelVersion": "hr-viton-v2",
      "resolution": "1024x768",
      "keypointsDetected": 18
    },
    "createdAt": "2026-02-26T10:30:00Z"
  }
}
```

### 2. 내 가상 피팅 결과 조회

```http
GET /virtual-tryon/me?page=1&limit=20
```

**Response**

```json
{
  "success": true,
  "data": {
    "results": [
      {
        "id": "uuid",
        "resultImageUrl": "https://...",
        "garmentType": "top",
        "createdAt": "2026-02-26T10:30:00Z"
      }
    ],
    "pagination": { ... }
  }
}
```

### 3. 가상 피팅 결과 상세 조회

```http
GET /virtual-tryon/{tryonId}
```

**Response**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "userImageUrl": "https://...",
    "garmentImageUrl": "https://...",
    "resultImageUrl": "https://...",
    "garmentType": "top",
    "processingTime": 2.8,
    "confidence": 0.92,
    "metadata": { ... },
    "createdAt": "2026-02-26T10:30:00Z"
  }
}
```

### 4. 가상 피팅 결과 삭제

```http
DELETE /virtual-tryon/{tryonId}
```

---

## 💳 결제 (Payments)

### 1. 결제 시작

```http
POST /payments
```

**Request Body**

```json
{
  "consultationId": "uuid",
  "paymentMethod": "card",  // "card" | "bank_transfer" | "toss"
  "amount": 50000
}
```

**Response**

```json
{
  "success": true,
  "data": {
    "paymentId": "uuid",
    "orderId": "ORDER-20260226-123456",
    "amount": 50000,
    "paymentMethod": "card",
    "status": "pending",
    "checkoutUrl": "https://pay.fittingmate.com/checkout/uuid",
    "createdAt": "2026-02-26T10:30:00Z"
  }
}
```

### 2. 결제 확인 (Webhook)

```http
POST /payments/webhook/toss
```

**Request Body** (Toss Payments Webhook)

```json
{
  "orderId": "ORDER-20260226-123456",
  "status": "DONE",
  "transactionKey": "toss-transaction-key",
  ...
}
```

### 3. 결제 내역 조회

```http
GET /payments/me?page=1&limit=20
```

**Response**

```json
{
  "success": true,
  "data": {
    "payments": [
      {
        "id": "uuid",
        "consultationId": "uuid",
        "amount": 50000,
        "platformFee": 5000,
        "paymentMethod": "card",
        "status": "completed",
        "transactionId": "toss-transaction-key",
        "paidAt": "2026-02-26T10:35:00Z",
        "createdAt": "2026-02-26T10:30:00Z"
      }
    ],
    "pagination": { ... }
  }
}
```

### 4. 환불 요청

```http
POST /payments/{paymentId}/refund
```

**Request Body**

```json
{
  "reason": "상담이 진행되지 않았습니다.",
  "amount": 50000  // 부분 환불 가능
}
```

---

## ⭐ 리뷰 (Reviews)

### 1. 리뷰 작성

```http
POST /reviews
```

**Request Body**

```json
{
  "consultationId": "uuid",
  "expertId": "uuid",
  "rating": 5,
  "comment": "정말 만족스러운 상담이었습니다!",
  "images": ["https://...", "https://..."]
}
```

**Response**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "consultationId": "uuid",
    "customerId": "uuid",
    "expertId": "uuid",
    "rating": 5,
    "comment": "정말 만족스러운 상담이었습니다!",
    "images": ["https://...", "https://..."],
    "createdAt": "2026-02-26T15:00:00Z"
  }
}
```

### 2. 전문가 리뷰 조회

```http
GET /experts/{expertId}/reviews?page=1&limit=20&sortBy=createdAt
```

**Query Parameters**
- `sortBy`: `createdAt` | `rating`

**Response**

```json
{
  "success": true,
  "data": {
    "reviews": [
      {
        "id": "uuid",
        "customer": {
          "name": "홍길동",
          "profileImage": "https://..."
        },
        "rating": 5,
        "comment": "정말 만족스러운 상담이었습니다!",
        "images": ["https://..."],
        "createdAt": "2026-02-26T15:00:00Z"
      }
    ],
    "summary": {
      "averageRating": 4.8,
      "totalReviews": 245,
      "ratingDistribution": {
        "5": 180,
        "4": 50,
        "3": 10,
        "2": 3,
        "1": 2
      }
    },
    "pagination": { ... }
  }
}
```

### 3. 리뷰 수정

```http
PATCH /reviews/{reviewId}
```

**Request Body**

```json
{
  "rating": 5,
  "comment": "수정된 리뷰 내용"
}
```

### 4. 리뷰 삭제

```http
DELETE /reviews/{reviewId}
```

---

## 🔍 검색 (Search)

### 1. 통합 검색

```http
GET /search?q=캐주얼&type=expert&page=1&limit=20
```

**Query Parameters**
- `q`: 검색 키워드
- `type`: `expert` | `style` | `all`

**Response**

```json
{
  "success": true,
  "data": {
    "experts": [ ... ],
    "styles": [ ... ],
    "pagination": { ... }
  }
}
```

### 2. 전문가 자동완성

```http
GET /search/autocomplete/experts?q=김
```

**Response**

```json
{
  "success": true,
  "data": {
    "suggestions": [
      {
        "id": "uuid",
        "name": "김스타일리스트",
        "profileImage": "https://...",
        "specialties": ["캐주얼", "비즈니스"]
      }
    ]
  }
}
```

---

## 📊 통계 (Analytics)

### 1. 전문가 대시보드 통계

```http
GET /analytics/expert/dashboard
```

**Response**

```json
{
  "success": true,
  "data": {
    "totalConsultations": 120,
    "completedConsultations": 115,
    "totalRevenue": 5750000,
    "averageRating": 4.8,
    "reviewCount": 98,
    "thisMonthStats": {
      "consultations": 15,
      "revenue": 750000,
      "newReviews": 12
    },
    "revenueChart": [
      { "month": "2026-01", "revenue": 2000000 },
      { "month": "2026-02", "revenue": 2500000 }
    ]
  }
}
```

### 2. 고객 활동 통계

```http
GET /analytics/customer/dashboard
```

**Response**

```json
{
  "success": true,
  "data": {
    "totalConsultations": 8,
    "totalSpent": 400000,
    "favoriteExperts": [ ... ],
    "recentActivities": [ ... ]
  }
}
```

---

## 🔔 알림 (Notifications)

### 1. 알림 목록 조회

```http
GET /notifications?page=1&limit=20&isRead=false
```

**Response**

```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "uuid",
        "type": "consultation_confirmed",
        "title": "상담이 확정되었습니다",
        "message": "김스타일리스트님이 상담을 수락했습니다.",
        "data": {
          "consultationId": "uuid"
        },
        "isRead": false,
        "createdAt": "2026-02-26T10:30:00Z"
      }
    ],
    "unreadCount": 5,
    "pagination": { ... }
  }
}
```

### 2. 알림 읽음 처리

```http
POST /notifications/{notificationId}/read
```

### 3. 모든 알림 읽음 처리

```http
POST /notifications/read-all
```

---

## 🛠️ 관리자 (Admin)

### 1. 사용자 목록 조회

```http
GET /admin/users?page=1&limit=50&userType=expert&status=active
```

### 2. 전문가 인증 승인

```http
POST /admin/experts/{expertId}/verify
```

**Request Body**

```json
{
  "isVerified": true,
  "note": "서류 확인 완료"
}
```

### 3. 플랫폼 통계

```http
GET /admin/stats?startDate=2026-01-01&endDate=2026-02-26
```

**Response**

```json
{
  "success": true,
  "data": {
    "totalUsers": 5000,
    "totalExperts": 250,
    "totalConsultations": 1200,
    "totalRevenue": 60000000,
    "platformFee": 6000000,
    "dailyActiveUsers": 450,
    "monthlyActiveUsers": 2100
  }
}
```

---

## 📝 에러 코드

| 코드 | 설명 |
|------|------|
| `AUTH_001` | 인증 토큰이 유효하지 않습니다 |
| `AUTH_002` | 토큰이 만료되었습니다 |
| `AUTH_003` | 권한이 없습니다 |
| `USER_001` | 사용자를 찾을 수 없습니다 |
| `USER_002` | 이미 존재하는 이메일입니다 |
| `EXPERT_001` | 전문가를 찾을 수 없습니다 |
| `EXPERT_002` | 전문가 인증이 필요합니다 |
| `CONSULTATION_001` | 상담을 찾을 수 없습니다 |
| `CONSULTATION_002` | 이미 예약된 시간입니다 |
| `PAYMENT_001` | 결제 처리 중 오류가 발생했습니다 |
| `PAYMENT_002` | 이미 결제된 상담입니다 |
| `TRYON_001` | AI 처리 중 오류가 발생했습니다 |
| `TRYON_002` | 포즈를 인식할 수 없습니다 |
| `VALIDATION_001` | 입력값이 유효하지 않습니다 |
| `SERVER_001` | 서버 내부 오류가 발생했습니다 |

---

## 🚀 Rate Limiting

```yaml
일반 사용자:
  - 60 requests / 분
  - 1000 requests / 시간

인증된 사용자:
  - 120 requests / 분
  - 5000 requests / 시간

AI 가상 피팅:
  - 10 requests / 분
  - 100 requests / 일
```

**Rate Limit 초과 시 응답**

```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "요청 한도를 초과했습니다. 잠시 후 다시 시도해주세요.",
    "retryAfter": 60
  }
}
```

---

## 📚 WebSocket API (실시간 채팅)

### 연결

```javascript
const socket = io('wss://api.fittingmate.com', {
  auth: {
    token: 'Bearer jwt_token'
  }
});
```

### 이벤트

#### 채팅방 입장

```javascript
socket.emit('join_room', {
  roomId: 'uuid'
});
```

#### 메시지 수신

```javascript
socket.on('new_message', (data) => {
  console.log(data);
  // {
  //   id: 'uuid',
  //   senderId: 'uuid',
  //   message: '안녕하세요!',
  //   createdAt: '2026-02-26T10:30:00Z'
  // }
});
```

#### 메시지 전송

```javascript
socket.emit('send_message', {
  roomId: 'uuid',
  message: '안녕하세요!'
});
```

#### 타이핑 표시

```javascript
// 타이핑 시작
socket.emit('typing_start', { roomId: 'uuid' });

// 타이핑 종료
socket.emit('typing_end', { roomId: 'uuid' });

// 타이핑 수신
socket.on('user_typing', (data) => {
  console.log(`${data.userName}님이 입력 중...`);
});
```

---

**작성일**: 2026-02-26
**버전**: 1.0.0
**작성자**: FittingMate Backend Team
