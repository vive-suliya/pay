# FittingMate 프론트엔드 개발 가이드

## 📋 목차

1. [기술 스택](#기술-스택)
2. [프로젝트 구조](#프로젝트-구조)
3. [디자인 시스템](#디자인-시스템)
4. [페이지 구성](#페이지-구성)
5. [상태 관리](#상태-관리)
6. [컴포넌트 가이드](#컴포넌트-가이드)
7. [라우팅](#라우팅)
8. [성능 최적화](#성능-최적화)

---

## 🛠️ 기술 스택

### Core

```json
{
  "react": "^18.2.0",
  "typescript": "^5.3.3",
  "vite": "^5.0.11"
}
```

### 상태 관리

```json
{
  "zustand": "^4.5.0",
  "@tanstack/react-query": "^5.17.19"
}
```

### 라우팅

```json
{
  "react-router-dom": "^6.21.3"
}
```

### UI 라이브러리

```json
{
  "tailwindcss": "^3.4.1",
  "@headlessui/react": "^1.7.18",
  "@radix-ui/react-dialog": "^1.0.5",
  "@radix-ui/react-dropdown-menu": "^2.0.6",
  "framer-motion": "^11.0.3"
}
```

### 폼 관리

```json
{
  "react-hook-form": "^7.49.3",
  "zod": "^3.22.4"
}
```

### 이미지 처리

```json
{
  "react-dropzone": "^14.2.3",
  "react-image-crop": "^11.0.5",
  "react-image-gallery": "^1.3.0"
}
```

### 유틸리티

```json
{
  "axios": "^1.6.5",
  "date-fns": "^3.2.0",
  "clsx": "^2.1.0",
  "socket.io-client": "^4.6.1"
}
```

---

## 📁 프로젝트 구조

```
services/frontend/
├── public/
│   ├── favicon.ico
│   └── images/
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── Router.tsx
│   │   └── providers/
│   │       ├── QueryProvider.tsx
│   │       ├── AuthProvider.tsx
│   │       └── ThemeProvider.tsx
│   ├── pages/
│   │   ├── home/
│   │   │   └── HomePage.tsx
│   │   ├── experts/
│   │   │   ├── ExpertListPage.tsx
│   │   │   └── ExpertDetailPage.tsx
│   │   ├── consultations/
│   │   │   ├── ConsultationRequestPage.tsx
│   │   │   └── ConsultationDetailPage.tsx
│   │   ├── virtual-tryon/
│   │   │   └── VirtualTryOnPage.tsx
│   │   ├── profile/
│   │   │   ├── CustomerProfilePage.tsx
│   │   │   └── ExpertProfilePage.tsx
│   │   ├── chat/
│   │   │   └── ChatRoomPage.tsx
│   │   └── auth/
│   │       ├── LoginPage.tsx
│   │       └── SignupPage.tsx
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Spinner.tsx
│   │   │   └── ...
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── Navigation.tsx
│   │   ├── experts/
│   │   │   ├── ExpertCard.tsx
│   │   │   ├── ExpertGrid.tsx
│   │   │   ├── ExpertFilter.tsx
│   │   │   └── ...
│   │   ├── consultations/
│   │   │   ├── ConsultationCard.tsx
│   │   │   ├── ConsultationList.tsx
│   │   │   └── ...
│   │   ├── chat/
│   │   │   ├── ChatMessage.tsx
│   │   │   ├── ChatInput.tsx
│   │   │   └── ...
│   │   └── virtual-tryon/
│   │       ├── ImageUploader.tsx
│   │       ├── TryOnResult.tsx
│   │       └── ...
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useExperts.ts
│   │   ├── useConsultations.ts
│   │   ├── useVirtualTryOn.ts
│   │   ├── useChat.ts
│   │   └── ...
│   ├── stores/
│   │   ├── authStore.ts
│   │   ├── userStore.ts
│   │   └── uiStore.ts
│   ├── services/
│   │   ├── api/
│   │   │   ├── client.ts
│   │   │   ├── auth.ts
│   │   │   ├── experts.ts
│   │   │   ├── consultations.ts
│   │   │   ├── virtualTryOn.ts
│   │   │   └── ...
│   │   ├── socket/
│   │   │   └── chatSocket.ts
│   │   └── storage/
│   │       └── localStorage.ts
│   ├── utils/
│   │   ├── format.ts
│   │   ├── validation.ts
│   │   └── constants.ts
│   ├── types/
│   │   ├── user.ts
│   │   ├── expert.ts
│   │   ├── consultation.ts
│   │   └── ...
│   ├── styles/
│   │   ├── globals.css
│   │   └── tailwind.config.js
│   └── assets/
│       ├── images/
│       └── icons/
├── .env.example
├── .env.development
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

---

## 🎨 디자인 시스템 (무신사 스타일)

### 컬러 팔레트

```css
/* tailwind.config.js */
module.exports = {
  theme: {
    extend: {
      colors: {
        // Primary (무신사 스타일)
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
        },
        // Neutral (깔끔한 회색)
        gray: {
          50: '#fafafa',
          100: '#f5f5f5',
          200: '#e5e5e5',
          300: '#d4d4d4',
          400: '#a3a3a3',
          500: '#737373',
          600: '#525252',
          700: '#404040',
          800: '#262626',
          900: '#171717',
        },
        // Semantic
        success: '#10b981',
        warning: '#f59e0b',
        error: '#ef4444',
        info: '#3b82f6',
      }
    }
  }
}
```

### 타이포그래피

```css
/* Pretendard 폰트 (무신사와 유사) */
@import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css');

body {
  font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, system-ui, Roboto, sans-serif;
}

/* 텍스트 스타일 */
.text-display {
  font-size: 2.5rem;      /* 40px */
  font-weight: 700;
  line-height: 1.2;
}

.text-heading-1 {
  font-size: 2rem;        /* 32px */
  font-weight: 700;
  line-height: 1.3;
}

.text-heading-2 {
  font-size: 1.5rem;      /* 24px */
  font-weight: 600;
  line-height: 1.4;
}

.text-heading-3 {
  font-size: 1.25rem;     /* 20px */
  font-weight: 600;
  line-height: 1.5;
}

.text-body-1 {
  font-size: 1rem;        /* 16px */
  font-weight: 400;
  line-height: 1.6;
}

.text-body-2 {
  font-size: 0.875rem;    /* 14px */
  font-weight: 400;
  line-height: 1.6;
}

.text-caption {
  font-size: 0.75rem;     /* 12px */
  font-weight: 400;
  line-height: 1.5;
}
```

### 레이아웃

```css
/* 무신사 스타일 그리드 */
.container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 20px;
}

/* 상품 그리드 (전문가 카드) */
.grid-experts {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
}

/* 반응형 */
@media (max-width: 768px) {
  .grid-experts {
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }
}
```

---

## 📄 페이지 구성

### 1. 홈페이지 (무신사 스타일)

```tsx
// src/pages/home/HomePage.tsx
import { useState } from 'react';
import { useExperts } from '@/hooks/useExperts';
import ExpertCard from '@/components/experts/ExpertCard';
import HeroSection from '@/components/home/HeroSection';
import CategoryFilter from '@/components/home/CategoryFilter';

export default function HomePage() {
  const [category, setCategory] = useState<string>('all');
  const { data: experts, isLoading } = useExperts({ category });

  return (
    <div className="min-h-screen">
      {/* Hero Section - 무신사 스타일 큰 비주얼 */}
      <HeroSection />

      {/* 카테고리 필터 */}
      <div className="container py-8">
        <CategoryFilter
          selected={category}
          onChange={setCategory}
        />
      </div>

      {/* 전문가 그리드 */}
      <div className="container py-12">
        <h2 className="text-heading-1 mb-8">추천 스타일리스트</h2>

        {isLoading ? (
          <div className="grid-experts">
            {Array.from({ length: 8 }).map((_, i) => (
              <ExpertCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid-experts">
            {experts?.map((expert) => (
              <ExpertCard key={expert.id} expert={expert} />
            ))}
          </div>
        )}
      </div>

      {/* AI 가상 피팅 CTA */}
      <div className="bg-gray-50 py-20">
        <div className="container text-center">
          <h2 className="text-heading-1 mb-4">
            AI 가상 피팅으로 미리 확인해보세요
          </h2>
          <p className="text-body-1 text-gray-600 mb-8">
            내 사진에 옷을 가상으로 입혀볼 수 있어요
          </p>
          <Button size="lg" href="/virtual-tryon">
            지금 체험하기
          </Button>
        </div>
      </div>
    </div>
  );
}
```

### 2. 전문가 목록 페이지

```tsx
// src/pages/experts/ExpertListPage.tsx
import { useState } from 'react';
import { useExperts } from '@/hooks/useExperts';
import ExpertGrid from '@/components/experts/ExpertGrid';
import ExpertFilter from '@/components/experts/ExpertFilter';
import SortDropdown from '@/components/common/SortDropdown';

export default function ExpertListPage() {
  const [filters, setFilters] = useState({
    specialty: '',
    minRating: 0,
    maxPrice: 100000,
  });
  const [sortBy, setSortBy] = useState<'rating' | 'reviewCount' | 'hourlyRate'>('rating');

  const { data, isLoading } = useExperts({
    ...filters,
    sortBy,
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container py-8">
        {/* 헤더 */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-heading-1">스타일리스트 찾기</h1>
          <SortDropdown value={sortBy} onChange={setSortBy} />
        </div>

        <div className="flex gap-8">
          {/* 필터 사이드바 */}
          <aside className="w-64 shrink-0">
            <ExpertFilter filters={filters} onChange={setFilters} />
          </aside>

          {/* 전문가 그리드 */}
          <main className="flex-1">
            {isLoading ? (
              <div>로딩 중...</div>
            ) : (
              <ExpertGrid
                experts={data?.experts || []}
                pagination={data?.pagination}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
```

### 3. 전문가 상세 페이지

```tsx
// src/pages/experts/ExpertDetailPage.tsx
import { useParams } from 'react-router-dom';
import { useExpert } from '@/hooks/useExperts';
import ExpertProfile from '@/components/experts/ExpertProfile';
import PortfolioGallery from '@/components/experts/PortfolioGallery';
import ReviewList from '@/components/reviews/ReviewList';
import BookingCard from '@/components/consultations/BookingCard';

export default function ExpertDetailPage() {
  const { expertId } = useParams<{ expertId: string }>();
  const { data: expert, isLoading } = useExpert(expertId!);

  if (isLoading) return <div>로딩 중...</div>;
  if (!expert) return <div>전문가를 찾을 수 없습니다.</div>;

  return (
    <div className="min-h-screen bg-white">
      <div className="container py-12">
        <div className="grid grid-cols-3 gap-12">
          {/* 왼쪽: 프로필 & 포트폴리오 */}
          <div className="col-span-2">
            <ExpertProfile expert={expert} />

            <div className="mt-12">
              <h2 className="text-heading-2 mb-6">포트폴리오</h2>
              <PortfolioGallery images={expert.portfolioImages} />
            </div>

            <div className="mt-12">
              <h2 className="text-heading-2 mb-6">
                리뷰 ({expert.reviewCount})
              </h2>
              <ReviewList expertId={expertId!} />
            </div>
          </div>

          {/* 오른쪽: 예약 카드 (Sticky) */}
          <div>
            <div className="sticky top-20">
              <BookingCard expert={expert} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
```

### 4. AI 가상 피팅 페이지

```tsx
// src/pages/virtual-tryon/VirtualTryOnPage.tsx
import { useState } from 'react';
import { useVirtualTryOn } from '@/hooks/useVirtualTryOn';
import ImageUploader from '@/components/virtual-tryon/ImageUploader';
import TryOnResult from '@/components/virtual-tryon/TryOnResult';
import GarmentSelector from '@/components/virtual-tryon/GarmentSelector';

export default function VirtualTryOnPage() {
  const [userImage, setUserImage] = useState<File | null>(null);
  const [garmentImage, setGarmentImage] = useState<File | null>(null);

  const { mutate: tryOn, data: result, isLoading } = useVirtualTryOn();

  const handleTryOn = () => {
    if (userImage && garmentImage) {
      tryOn({ userImage, garmentImage });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container py-12">
        <h1 className="text-heading-1 text-center mb-12">
          AI 가상 피팅
        </h1>

        <div className="max-w-6xl mx-auto">
          {!result ? (
            <div className="grid grid-cols-2 gap-8">
              {/* 사용자 이미지 업로드 */}
              <div>
                <h2 className="text-heading-3 mb-4">내 사진</h2>
                <ImageUploader
                  onUpload={setUserImage}
                  preview={userImage}
                  aspectRatio={3 / 4}
                />
                <p className="text-body-2 text-gray-600 mt-2">
                  전신이 나온 사진을 업로드해주세요
                </p>
              </div>

              {/* 의류 이미지 선택 */}
              <div>
                <h2 className="text-heading-3 mb-4">입어볼 옷</h2>
                <GarmentSelector onSelect={setGarmentImage} />
              </div>
            </div>
          ) : (
            <TryOnResult result={result} />
          )}

          {/* 시작 버튼 */}
          {!result && (
            <div className="text-center mt-8">
              <Button
                size="lg"
                onClick={handleTryOn}
                disabled={!userImage || !garmentImage || isLoading}
                loading={isLoading}
              >
                가상 피팅 시작
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```

### 5. 채팅 페이지

```tsx
// src/pages/chat/ChatRoomPage.tsx
import { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useChat } from '@/hooks/useChat';
import ChatMessage from '@/components/chat/ChatMessage';
import ChatInput from '@/components/chat/ChatInput';

export default function ChatRoomPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    messages,
    sendMessage,
    isTyping,
    isLoading
  } = useChat(roomId!);

  // 자동 스크롤
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="h-screen flex flex-col">
      {/* 헤더 */}
      <div className="bg-white border-b px-6 py-4">
        <h2 className="text-heading-3">김스타일리스트</h2>
      </div>

      {/* 메시지 목록 */}
      <div className="flex-1 overflow-y-auto px-6 py-4 bg-gray-50">
        {isLoading ? (
          <div>로딩 중...</div>
        ) : (
          messages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))
        )}

        {isTyping && (
          <div className="text-body-2 text-gray-500">
            상대방이 입력 중...
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 입력창 */}
      <div className="bg-white border-t px-6 py-4">
        <ChatInput onSend={sendMessage} />
      </div>
    </div>
  );
}
```

---

## 🗂️ 상태 관리

### Zustand (전역 상태)

```typescript
// src/stores/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  name: string;
  userType: 'customer' | 'expert';
  profileImage?: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  login: (user: User, accessToken: string) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,

      login: (user, accessToken) => set({
        user,
        accessToken,
        isAuthenticated: true,
      }),

      logout: () => set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
      }),

      updateUser: (userData) => set((state) => ({
        user: state.user ? { ...state.user, ...userData } : null,
      })),
    }),
    {
      name: 'auth-storage',
    }
  )
);
```

### React Query (서버 상태)

```typescript
// src/hooks/useExperts.ts
import { useQuery, useMutation } from '@tanstack/react-query';
import { expertsApi } from '@/services/api/experts';

export function useExperts(params?: ExpertListParams) {
  return useQuery({
    queryKey: ['experts', params],
    queryFn: () => expertsApi.getList(params),
    staleTime: 5 * 60 * 1000, // 5분
  });
}

export function useExpert(expertId: string) {
  return useQuery({
    queryKey: ['expert', expertId],
    queryFn: () => expertsApi.getById(expertId),
    enabled: !!expertId,
  });
}

export function useBookConsultation() {
  return useMutation({
    mutationFn: expertsApi.bookConsultation,
    onSuccess: () => {
      // 상담 목록 새로고침
      queryClient.invalidateQueries({ queryKey: ['consultations'] });
    },
  });
}
```

---

## 🧩 컴포넌트 가이드

### 공통 Button 컴포넌트

```tsx
// src/components/common/Button.tsx
import { forwardRef, ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  className,
  disabled,
  ...props
}, ref) => {
  return (
    <button
      ref={ref}
      className={clsx(
        'inline-flex items-center justify-center font-medium transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        'disabled:opacity-50 disabled:pointer-events-none',
        {
          // Variant
          'bg-primary-600 text-white hover:bg-primary-700': variant === 'primary',
          'bg-gray-200 text-gray-900 hover:bg-gray-300': variant === 'secondary',
          'border-2 border-gray-300 hover:border-gray-400': variant === 'outline',
          'hover:bg-gray-100': variant === 'ghost',

          // Size
          'h-8 px-3 text-sm': size === 'sm',
          'h-10 px-4 text-base': size === 'md',
          'h-12 px-6 text-lg': size === 'lg',

          // Full width
          'w-full': fullWidth,
        },
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <Spinner className="mr-2" size="sm" />
      )}
      {children}
    </button>
  );
});

export default Button;
```

### 전문가 카드 컴포넌트 (무신사 스타일)

```tsx
// src/components/experts/ExpertCard.tsx
import { Link } from 'react-router-dom';
import { Expert } from '@/types/expert';
import { StarIcon } from '@heroicons/react/24/solid';

interface ExpertCardProps {
  expert: Expert;
}

export default function ExpertCard({ expert }: ExpertCardProps) {
  return (
    <Link
      to={`/experts/${expert.id}`}
      className="group block"
    >
      {/* 프로필 이미지 */}
      <div className="aspect-[3/4] overflow-hidden bg-gray-100 mb-3">
        <img
          src={expert.user.profileImage}
          alt={expert.user.name}
          className="w-full h-full object-cover transition-transform group-hover:scale-105"
        />

        {/* 인증 뱃지 */}
        {expert.isVerified && (
          <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-1 rounded">
            인증
          </div>
        )}
      </div>

      {/* 정보 */}
      <div className="space-y-1">
        <h3 className="text-body-1 font-medium group-hover:underline">
          {expert.user.name}
        </h3>

        <div className="flex items-center gap-1 text-body-2 text-gray-600">
          <StarIcon className="w-4 h-4 text-yellow-400" />
          <span className="font-medium">{expert.rating.toFixed(1)}</span>
          <span>({expert.reviewCount})</span>
        </div>

        <div className="text-body-2 text-gray-600">
          {expert.specialties.slice(0, 2).join(', ')}
        </div>

        <div className="text-body-1 font-semibold">
          {expert.hourlyRate.toLocaleString()}원/시간
        </div>
      </div>
    </Link>
  );
}
```

---

## 🚀 성능 최적화

### 1. 이미지 최적화

```tsx
// 지연 로딩
<img
  src={imageUrl}
  alt="..."
  loading="lazy"
/>

// Next-gen 이미지 포맷
<picture>
  <source srcSet={`${imageUrl}.webp`} type="image/webp" />
  <source srcSet={`${imageUrl}.jpg`} type="image/jpeg" />
  <img src={`${imageUrl}.jpg`} alt="..." />
</picture>
```

### 2. Code Splitting

```tsx
// 페이지별 lazy loading
import { lazy, Suspense } from 'react';

const ExpertDetailPage = lazy(() => import('@/pages/experts/ExpertDetailPage'));

<Suspense fallback={<PageSkeleton />}>
  <ExpertDetailPage />
</Suspense>
```

### 3. 무한 스크롤

```tsx
import { useInfiniteQuery } from '@tanstack/react-query';
import { useInView } from 'react-intersection-observer';

export function useInfiniteExperts() {
  const { ref, inView } = useInView();

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['experts-infinite'],
    queryFn: ({ pageParam = 1 }) =>
      expertsApi.getList({ page: pageParam }),
    getNextPageParam: (lastPage) =>
      lastPage.pagination.page < lastPage.pagination.totalPages
        ? lastPage.pagination.page + 1
        : undefined,
  });

  // 화면에 들어오면 자동으로 다음 페이지 로드
  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, fetchNextPage]);

  return { data, ref, isFetchingNextPage };
}
```

---

**작성일**: 2026-02-26
**버전**: 1.0.0
**작성자**: FittingMate Frontend Team
