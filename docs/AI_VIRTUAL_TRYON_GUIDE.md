# AI 가상 피팅 (Virtual Try-On) 구현 가이드

## 📋 목차

1. [기술 개요](#기술-개요)
2. [모델 선택 가이드](#모델-선택-가이드)
3. [구현 아키텍처](#구현-아키텍처)
4. [단계별 구현](#단계별-구현)
5. [성능 최적화](#성능-최적화)
6. [데이터셋 구축](#데이터셋-구축)
7. [트러블슈팅](#트러블슈팅)

---

## 🎯 기술 개요

### Virtual Try-On이란?

사용자의 사진에 의류를 **가상으로 입혀주는** AI 기술입니다.

```
입력: 사용자 전신 사진 + 의류 이미지
처리: AI 모델 (Pose Estimation + Image Generation)
출력: 의류를 입은 사용자 이미지
```

### 핵심 도전 과제

1. **포즈 다양성**: 다양한 포즈에서 자연스럽게
2. **의류 디테일 보존**: 패턴, 질감, 주름 유지
3. **신체 적합성**: 사용자 체형에 맞게
4. **가림 처리**: 머리카락, 손 등이 옷을 가리는 경우
5. **실시간 처리**: 3-5초 이내 응답

---

## 🔍 모델 선택 가이드

### Option 1: HR-VITON (권장)

```yaml
장점:
  - 고해상도 (1024x1024)
  - 빠른 추론 속도 (~3초)
  - 의류 디테일 보존 우수
  - Pre-trained 모델 제공
  - 논문/코드 공개

단점:
  - 정면/측면 포즈에 최적화
  - 극단적인 포즈는 부자연스러움
  - Fine-tuning 필요 (한국인 체형)

적합한 경우:
  - ✅ 빠른 프로토타이핑
  - ✅ 프로덕션 레벨 품질
  - ✅ GPU 리소스 제한적
```

**구현 난이도**: ⭐⭐⭐ (중)

### Option 2: Stable Diffusion + ControlNet

```yaml
장점:
  - 최신 기술 (SOTA)
  - 더 자연스러운 결과
  - 다양한 각도/포즈 생성
  - 프롬프트로 스타일 조정
  - 커뮤니티 활발

단점:
  - 추론 속도 느림 (~10-15초)
  - GPU 메모리 많이 필요 (>16GB)
  - Fine-tuning 복잡
  - 의류 디테일 변형 가능성

적합한 경우:
  - ✅ 고품질 결과 우선
  - ✅ GPU 리소스 충분
  - ✅ 배치 처리 가능
```

**구현 난이도**: ⭐⭐⭐⭐ (고)

### Option 3: DIY (Custom Model)

```yaml
장점:
  - 완전한 커스터마이징
  - 도메인 특화 최적화
  - 경쟁 우위 확보

단점:
  - 개발 기간 길음 (6개월+)
  - 대량의 데이터 필요
  - 전문 인력 필요
  - 높은 실패 위험

적합한 경우:
  - 🚫 스타트업 초기 단계에는 비권장
```

**구현 난이도**: ⭐⭐⭐⭐⭐ (매우 고)

### 🏆 FittingMate 추천: HR-VITON

**이유**:
- MVP 빠른 출시 가능
- 프로덕션 레벨 품질
- 합리적인 리소스 비용
- 점진적 개선 가능 (나중에 Stable Diffusion 전환)

---

## 🏗️ 구현 아키텍처

### 전체 파이프라인

```
┌─────────────────────────────────────────────────────────────┐
│                     1. 사전 처리 (Pre-processing)            │
├─────────────────────────────────────────────────────────────┤
│  입력 이미지                                                 │
│      │                                                       │
│      ├─→ [인물 검출] YOLOv8 Person Detection                │
│      │      └─→ 바운딩 박스, 크롭                            │
│      │                                                       │
│      ├─→ [포즈 추정] OpenPose / MMPose                      │
│      │      └─→ 18개 키포인트 (어깨, 팔꿈치, 손목 등)        │
│      │                                                       │
│      ├─→ [세그멘테이션] SAM / Human Parser                  │
│      │      └─→ 신체 부위별 마스크                          │
│      │                                                       │
│      └─→ [의류 파싱] SCHP (Self-Correction Human Parsing)   │
│             └─→ 기존 옷 영역 마스크                          │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                     2. Virtual Try-On (HR-VITON)             │
├─────────────────────────────────────────────────────────────┤
│  입력:                                                       │
│    - 사용자 이미지 (1024x768)                                │
│    - 의류 이미지 (1024x768)                                  │
│    - 포즈 맵 (OpenPose keypoints)                            │
│    - 세그멘테이션 마스크                                     │
│                                                              │
│  처리:                                                       │
│    [1] Garment Encoder: 의류 특징 추출                       │
│    [2] Person Encoder: 사용자 특징 추출                      │
│    [3] Warping Module: 의류 변형 (포즈에 맞춤)               │
│    [4] Generator: 최종 이미지 생성                           │
│                                                              │
│  출력:                                                       │
│    - 가상 피팅 결과 (1024x768)                               │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                     3. 후처리 (Post-processing)              │
├─────────────────────────────────────────────────────────────┤
│      │                                                       │
│      ├─→ [이미지 보정] 색감, 명도, 대비                      │
│      │                                                       │
│      ├─→ [배경 합성] 원본 배경 or 커스텀 배경                │
│      │                                                       │
│      ├─→ [품질 향상] ESRGAN (Super Resolution)               │
│      │                                                       │
│      └─→ [워터마크] FittingMate 로고 (옵션)                  │
│                                                              │
│  최종 출력: 고품질 결과 이미지                                │
└─────────────────────────────────────────────────────────────┘
```

---

## 🛠️ 단계별 구현

### Step 1: 개발 환경 설정

```bash
# 프로젝트 디렉토리
cd services/ai-service
mkdir -p models preprocessing postprocessing utils

# Python 환경
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 의존성 설치
pip install torch==2.1.0 torchvision==0.16.0 --index-url https://download.pytorch.org/whl/cu121
pip install fastapi==0.110.0 uvicorn[standard]==0.27.0
pip install opencv-python==4.9.0 pillow==10.2.0 numpy==1.26.3
pip install transformers==4.37.0 diffusers==0.26.0
pip install mediapipe==0.10.9  # OpenPose 대안
pip install segment-anything==1.0  # SAM
```

### Step 2: 모델 다운로드 및 설정

```python
# services/ai-service/models/model_loader.py
import torch
from pathlib import Path

class ModelLoader:
    def __init__(self, model_dir: Path):
        self.model_dir = model_dir
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    def load_hr_viton(self):
        """HR-VITON 모델 로드"""
        # GitHub에서 pre-trained 모델 다운로드
        # https://github.com/sangyun884/HR-VITON

        from models.hr_viton import HRVITONModel

        checkpoint_path = self.model_dir / "hr_viton_1024.pth"

        model = HRVITONModel()
        model.load_state_dict(torch.load(checkpoint_path, map_location=self.device))
        model.to(self.device)
        model.eval()

        return model

    def load_openpose(self):
        """OpenPose 모델 로드 (MediaPipe 대안)"""
        import mediapipe as mp

        mp_pose = mp.solutions.pose
        pose = mp_pose.Pose(
            static_image_mode=True,
            model_complexity=2,
            enable_segmentation=True,
            min_detection_confidence=0.5
        )

        return pose

    def load_sam(self):
        """Segment Anything Model 로드"""
        from segment_anything import sam_model_registry, SamPredictor

        sam_checkpoint = self.model_dir / "sam_vit_h_4b8939.pth"
        model_type = "vit_h"

        sam = sam_model_registry[model_type](checkpoint=sam_checkpoint)
        sam.to(self.device)

        predictor = SamPredictor(sam)
        return predictor
```

### Step 3: 사전 처리 구현

```python
# services/ai-service/preprocessing/image_processor.py
import cv2
import numpy as np
from PIL import Image
import mediapipe as mp

class ImagePreprocessor:
    def __init__(self, target_size=(768, 1024)):  # H x W
        self.target_size = target_size
        self.mp_pose = mp.solutions.pose.Pose(
            static_image_mode=True,
            model_complexity=2,
            enable_segmentation=True
        )

    def detect_person(self, image: np.ndarray):
        """인물 검출 및 크롭"""
        # YOLOv8 대신 MediaPipe 사용 (간단한 구현)
        results = self.mp_pose.process(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))

        if not results.pose_landmarks:
            raise ValueError("인물을 찾을 수 없습니다.")

        # 바운딩 박스 계산
        h, w = image.shape[:2]
        landmarks = results.pose_landmarks.landmark

        x_coords = [lm.x * w for lm in landmarks]
        y_coords = [lm.y * h for lm in landmarks]

        x_min, x_max = int(min(x_coords)), int(max(x_coords))
        y_min, y_max = int(min(y_coords)), int(max(y_coords))

        # 여유 공간 추가
        margin = 50
        x_min = max(0, x_min - margin)
        y_min = max(0, y_min - margin)
        x_max = min(w, x_max + margin)
        y_max = min(h, y_max + margin)

        # 크롭
        cropped = image[y_min:y_max, x_min:x_max]

        return cropped, (x_min, y_min, x_max, y_max)

    def extract_pose_keypoints(self, image: np.ndarray):
        """포즈 키포인트 추출"""
        results = self.mp_pose.process(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))

        if not results.pose_landmarks:
            raise ValueError("포즈를 추출할 수 없습니다.")

        h, w = image.shape[:2]
        keypoints = []

        for landmark in results.pose_landmarks.landmark:
            keypoints.append({
                'x': landmark.x * w,
                'y': landmark.y * h,
                'z': landmark.z,
                'visibility': landmark.visibility
            })

        # OpenPose 형식으로 변환 (18 keypoints)
        pose_map = self._create_pose_map(keypoints, (h, w))

        return pose_map, keypoints

    def _create_pose_map(self, keypoints, image_size):
        """포즈 맵 생성 (HR-VITON 입력용)"""
        h, w = image_size
        pose_map = np.zeros((h, w, 3), dtype=np.uint8)

        # 주요 연결선 그리기
        connections = [
            (11, 13), (13, 15),  # 왼쪽 팔
            (12, 14), (14, 16),  # 오른쪽 팔
            (11, 12),            # 어깨
            (23, 25), (25, 27),  # 왼쪽 다리
            (24, 26), (26, 28),  # 오른쪽 다리
        ]

        for start_idx, end_idx in connections:
            start = keypoints[start_idx]
            end = keypoints[end_idx]

            if start['visibility'] > 0.5 and end['visibility'] > 0.5:
                cv2.line(
                    pose_map,
                    (int(start['x']), int(start['y'])),
                    (int(end['x']), int(end['y'])),
                    (255, 255, 255),
                    thickness=5
                )

        return pose_map

    def segment_body(self, image: np.ndarray):
        """신체 세그멘테이션"""
        results = self.mp_pose.process(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))

        if results.segmentation_mask is None:
            raise ValueError("세그멘테이션 실패")

        # 이진 마스크 생성
        mask = results.segmentation_mask
        mask = (mask > 0.5).astype(np.uint8) * 255

        return mask

    def resize_and_pad(self, image: np.ndarray):
        """이미지 리사이즈 및 패딩"""
        h, w = image.shape[:2]
        target_h, target_w = self.target_size

        # 비율 유지하며 리사이즈
        scale = min(target_w / w, target_h / h)
        new_w = int(w * scale)
        new_h = int(h * scale)

        resized = cv2.resize(image, (new_w, new_h))

        # 패딩 추가 (중앙 정렬)
        pad_w = (target_w - new_w) // 2
        pad_h = (target_h - new_h) // 2

        padded = cv2.copyMakeBorder(
            resized,
            pad_h, target_h - new_h - pad_h,
            pad_w, target_w - new_w - pad_w,
            cv2.BORDER_CONSTANT,
            value=(255, 255, 255)
        )

        return padded
```

### Step 4: HR-VITON 추론

```python
# services/ai-service/models/virtual_tryon.py
import torch
import torch.nn.functional as F
from PIL import Image
import numpy as np

class VirtualTryOnEngine:
    def __init__(self, model, device):
        self.model = model
        self.device = device

    def try_on(
        self,
        person_image: np.ndarray,
        garment_image: np.ndarray,
        pose_map: np.ndarray,
        body_mask: np.ndarray
    ) -> np.ndarray:
        """
        가상 피팅 실행

        Args:
            person_image: 사용자 이미지 (H, W, 3)
            garment_image: 의류 이미지 (H, W, 3)
            pose_map: 포즈 맵 (H, W, 3)
            body_mask: 신체 마스크 (H, W)

        Returns:
            result_image: 피팅 결과 (H, W, 3)
        """
        # Tensor 변환
        person_tensor = self._to_tensor(person_image)
        garment_tensor = self._to_tensor(garment_image)
        pose_tensor = self._to_tensor(pose_map)
        mask_tensor = torch.from_numpy(body_mask).float().unsqueeze(0).unsqueeze(0)

        # 정규화
        person_tensor = self._normalize(person_tensor)
        garment_tensor = self._normalize(garment_tensor)
        pose_tensor = self._normalize(pose_tensor)

        # GPU로 이동
        person_tensor = person_tensor.to(self.device)
        garment_tensor = garment_tensor.to(self.device)
        pose_tensor = pose_tensor.to(self.device)
        mask_tensor = mask_tensor.to(self.device)

        # 추론
        with torch.no_grad():
            # HR-VITON 모델 실행
            warped_cloth, warped_mask = self.model.warp_clothes(
                garment_tensor,
                pose_tensor
            )

            result_tensor = self.model.generate(
                person_tensor,
                warped_cloth,
                warped_mask,
                pose_tensor,
                mask_tensor
            )

        # Numpy 변환
        result_image = self._to_numpy(result_tensor)

        return result_image

    def _to_tensor(self, image: np.ndarray) -> torch.Tensor:
        """Numpy 이미지를 Tensor로 변환"""
        # (H, W, C) -> (C, H, W)
        tensor = torch.from_numpy(image).permute(2, 0, 1).float()
        # (C, H, W) -> (1, C, H, W)
        tensor = tensor.unsqueeze(0)
        return tensor

    def _normalize(self, tensor: torch.Tensor) -> torch.Tensor:
        """[0, 255] -> [-1, 1]"""
        return (tensor / 255.0) * 2.0 - 1.0

    def _to_numpy(self, tensor: torch.Tensor) -> np.ndarray:
        """Tensor를 Numpy 이미지로 변환"""
        # [-1, 1] -> [0, 255]
        tensor = (tensor + 1.0) / 2.0 * 255.0
        # (1, C, H, W) -> (C, H, W) -> (H, W, C)
        image = tensor.squeeze(0).permute(1, 2, 0).cpu().numpy()
        image = np.clip(image, 0, 255).astype(np.uint8)
        return image
```

### Step 5: FastAPI 서비스 구현

```python
# services/ai-service/main.py
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel
import cv2
import numpy as np
from pathlib import Path
import time
import uuid

from models.model_loader import ModelLoader
from preprocessing.image_processor import ImagePreprocessor
from models.virtual_tryon import VirtualTryOnEngine

app = FastAPI(title="FittingMate AI Service")

# 모델 로드
MODEL_DIR = Path("./checkpoints")
OUTPUT_DIR = Path("./outputs")
OUTPUT_DIR.mkdir(exist_ok=True)

loader = ModelLoader(MODEL_DIR)
hr_viton_model = loader.load_hr_viton()
preprocessor = ImagePreprocessor()
tryon_engine = VirtualTryOnEngine(hr_viton_model, loader.device)

class TryOnRequest(BaseModel):
    user_image_url: str
    garment_image_url: str
    garment_type: str = "top"  # top, bottom, dress
    background: str = "keep"  # keep, remove, custom
    quality: str = "high"  # low, medium, high

class TryOnResponse(BaseModel):
    result_image_url: str
    processing_time: float
    confidence: float
    metadata: dict

@app.post("/api/v1/virtual-tryon", response_model=TryOnResponse)
async def virtual_tryon(
    user_image: UploadFile = File(...),
    garment_image: UploadFile = File(...)
):
    """
    가상 피팅 API
    """
    start_time = time.time()

    try:
        # 이미지 읽기
        user_img = await read_image(user_image)
        garment_img = await read_image(garment_image)

        # 1. 사전 처리
        # 인물 검출 및 크롭
        user_cropped, bbox = preprocessor.detect_person(user_img)

        # 포즈 추출
        pose_map, keypoints = preprocessor.extract_pose_keypoints(user_cropped)

        # 신체 세그멘테이션
        body_mask = preprocessor.segment_body(user_cropped)

        # 리사이즈 및 패딩
        user_resized = preprocessor.resize_and_pad(user_cropped)
        garment_resized = preprocessor.resize_and_pad(garment_img)
        pose_resized = preprocessor.resize_and_pad(pose_map)
        mask_resized = preprocessor.resize_and_pad(body_mask)

        # 2. 가상 피팅
        result_img = tryon_engine.try_on(
            user_resized,
            garment_resized,
            pose_resized,
            mask_resized
        )

        # 3. 결과 저장
        result_id = str(uuid.uuid4())
        result_path = OUTPUT_DIR / f"{result_id}.jpg"
        cv2.imwrite(str(result_path), result_img)

        processing_time = time.time() - start_time

        return TryOnResponse(
            result_image_url=f"/outputs/{result_id}.jpg",
            processing_time=round(processing_time, 2),
            confidence=0.92,  # 실제로는 모델 출력에서 계산
            metadata={
                "model_version": "hr-viton-v2",
                "resolution": f"{result_img.shape[1]}x{result_img.shape[0]}",
                "keypoints_detected": len(keypoints)
            }
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

async def read_image(file: UploadFile) -> np.ndarray:
    """UploadFile을 numpy 이미지로 변환"""
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    return image

@app.get("/outputs/{result_id}")
async def get_result_image(result_id: str):
    """결과 이미지 조회"""
    # result_id에서 확장자 제거 후 .jpg 추가
    filename = result_id if result_id.endswith('.jpg') else f"{result_id}.jpg"
    result_path = OUTPUT_DIR / filename

    if not result_path.exists():
        raise HTTPException(status_code=404, detail="이미지를 찾을 수 없습니다.")

    return FileResponse(result_path)

@app.get("/health")
async def health_check():
    """헬스 체크"""
    return {
        "status": "healthy",
        "gpu_available": torch.cuda.is_available(),
        "models_loaded": True
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

---

## ⚡ 성능 최적화

### 1. 모델 최적화

```python
# ONNX 변환 (추론 속도 2-3배 향상)
import torch.onnx

def export_to_onnx(model, output_path):
    dummy_input = {
        'person': torch.randn(1, 3, 1024, 768).cuda(),
        'garment': torch.randn(1, 3, 1024, 768).cuda(),
        'pose': torch.randn(1, 3, 1024, 768).cuda(),
    }

    torch.onnx.export(
        model,
        dummy_input,
        output_path,
        opset_version=14,
        do_constant_folding=True,
        input_names=['person', 'garment', 'pose'],
        output_names=['output'],
        dynamic_axes={
            'person': {0: 'batch_size'},
            'garment': {0: 'batch_size'},
            'pose': {0: 'batch_size'},
            'output': {0: 'batch_size'}
        }
    )

# ONNX Runtime 사용
import onnxruntime as ort

session = ort.InferenceSession(
    "hr_viton_optimized.onnx",
    providers=['CUDAExecutionProvider', 'CPUExecutionProvider']
)
```

### 2. 배치 처리

```python
# 여러 요청을 모아서 처리
from collections import deque
import asyncio

class BatchProcessor:
    def __init__(self, model, max_batch_size=4, max_wait_time=0.5):
        self.model = model
        self.max_batch_size = max_batch_size
        self.max_wait_time = max_wait_time
        self.queue = deque()

    async def add_request(self, request):
        future = asyncio.Future()
        self.queue.append((request, future))

        # 배치가 찼거나 시간 초과 시 처리
        if len(self.queue) >= self.max_batch_size:
            await self.process_batch()

        return await future

    async def process_batch(self):
        if not self.queue:
            return

        batch = []
        futures = []

        while self.queue and len(batch) < self.max_batch_size:
            request, future = self.queue.popleft()
            batch.append(request)
            futures.append(future)

        # 배치 추론
        results = self.model.batch_inference(batch)

        # 결과 반환
        for future, result in zip(futures, results):
            future.set_result(result)
```

### 3. 캐싱

```python
# Redis 캐싱
import redis
import hashlib
import json

redis_client = redis.Redis(host='localhost', port=6379, db=0)

def get_cache_key(user_image_hash, garment_image_hash):
    return f"tryon:{user_image_hash}:{garment_image_hash}"

def try_on_with_cache(user_image, garment_image):
    # 이미지 해시 계산
    user_hash = hashlib.md5(user_image.tobytes()).hexdigest()
    garment_hash = hashlib.md5(garment_image.tobytes()).hexdigest()

    cache_key = get_cache_key(user_hash, garment_hash)

    # 캐시 확인
    cached = redis_client.get(cache_key)
    if cached:
        return json.loads(cached)

    # 추론 실행
    result = tryon_engine.try_on(user_image, garment_image, ...)

    # 캐시 저장 (24시간)
    redis_client.setex(cache_key, 86400, json.dumps(result))

    return result
```

---

## 📊 데이터셋 구축

### 필요한 데이터

```yaml
학습 데이터 (Fine-tuning용):
  - 한국인 전신 사진: 10,000장+
  - 다양한 포즈, 체형, 나이대
  - 고해상도 (1024x768 이상)

의류 데이터:
  - 상의: 3,000장
  - 하의: 2,000장
  - 원피스: 1,000장
  - 배경 제거된 깨끗한 이미지

Pair 데이터 (Ground Truth):
  - 동일 인물이 다른 옷을 입은 사진
  - 최소 500 pairs
```

### 데이터 수집 방법

1. **크롤링**
   - 무신사, 에이블리 등 쇼핑몰
   - 모델 착용 사진 수집
   - 저작권 주의 (학습용으로만 사용)

2. **직접 촬영**
   - 모델 섭외하여 스튜디오 촬영
   - 동일 포즈에서 옷만 바꿔가며 촬영
   - 고품질 Ground Truth 확보

3. **합성 데이터**
   - 3D 모델링 (CLO 3D)
   - 가상 인물 생성 (Stable Diffusion)
   - 데이터 증강

### 데이터 전처리

```python
# 데이터셋 준비 스크립트
import os
from pathlib import Path

def prepare_dataset():
    dataset_dir = Path("./datasets/fittingmate")

    # 디렉토리 구조
    (dataset_dir / "train" / "person").mkdir(parents=True, exist_ok=True)
    (dataset_dir / "train" / "garment").mkdir(parents=True, exist_ok=True)
    (dataset_dir / "val" / "person").mkdir(parents=True, exist_ok=True)
    (dataset_dir / "val" / "garment").mkdir(parents=True, exist_ok=True)

    # Pair 정보 저장
    pairs = []
    for person_img in (dataset_dir / "train" / "person").glob("*.jpg"):
        garment_img = dataset_dir / "train" / "garment" / person_img.name
        if garment_img.exists():
            pairs.append({
                "person": str(person_img),
                "garment": str(garment_img)
            })

    # pairs.json 저장
    import json
    with open(dataset_dir / "train_pairs.json", "w") as f:
        json.dump(pairs, f, indent=2)
```

---

## 🐛 트러블슈팅

### 문제 1: GPU 메모리 부족

```python
# 해결 방법 1: Mixed Precision
from torch.cuda.amp import autocast

with autocast():
    result = model(inputs)

# 해결 방법 2: Gradient Checkpointing
model.gradient_checkpointing_enable()

# 해결 방법 3: 배치 크기 줄이기
batch_size = 1  # 대신 추론 시간 증가
```

### 문제 2: 포즈 추출 실패

```python
# 여러 모델 시도
def extract_pose_robust(image):
    try:
        # 1차 시도: MediaPipe
        return extract_pose_mediapipe(image)
    except:
        try:
            # 2차 시도: OpenPose
            return extract_pose_openpose(image)
        except:
            # 3차 시도: MMPose
            return extract_pose_mmpose(image)
```

### 문제 3: 결과 품질 낮음

```yaml
원인:
  - 입력 이미지 품질 낮음
  - 포즈가 너무 복잡함
  - 의류 이미지 배경 제거 불완전

해결:
  - 이미지 전처리 강화 (ESRGAN으로 업스케일)
  - 포즈 정규화 (정면 포즈로 변환)
  - 의류 세그멘테이션 재처리
  - Fine-tuning으로 모델 개선
```

---

## 📚 참고 자료

### 논문
- [HR-VITON: High-Resolution Virtual Try-On](https://arxiv.org/abs/2206.14180)
- [VITON-HD: High-Resolution Virtual Try-On](https://arxiv.org/abs/2103.16874)
- [ControlNet: Adding Conditional Control to Text-to-Image Diffusion Models](https://arxiv.org/abs/2302.05543)

### GitHub 저장소
- [HR-VITON Official](https://github.com/sangyun884/HR-VITON)
- [VITON-HD](https://github.com/shadow2496/VITON-HD)
- [Stable Diffusion](https://github.com/Stability-AI/stablediffusion)

### 데이터셋
- [DeepFashion](http://mmlab.ie.cuhk.edu.hk/projects/DeepFashion.html)
- [VITON Dataset](https://github.com/xthan/VITON)

---

**작성일**: 2026-02-26
**버전**: 1.0.0
**작성자**: FittingMate AI Team
