import asyncio
import sys

# Windows 소켓 오류 우회
if sys.platform == "win32":
    asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())

from fastapi import FastAPI, File, UploadFile
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pathlib import Path
import tempfile
import time
import os

app = FastAPI(title="FittingMate AI Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── 모델 ────────────────────────────────────────────────
class TryOnResponse(BaseModel):
    result_image_url: str
    processing_time: float
    confidence: float
    metadata: dict


# ── Fashn 클라이언트 ────────────────────────────────────
from utils.genai_client import FashnClient

fashn = FashnClient()


# ── 라우트 ──────────────────────────────────────────────
@app.get("/")
async def root():
    return {"message": "FittingMate AI Service is running!"}


@app.get("/health")
async def health():
    return {"status": "healthy", "engine": "Fashn-IDM-VTON-v1.6"}


@app.post("/api/v1/virtual-tryon", response_model=TryOnResponse)
async def virtual_tryon(
    user_image: UploadFile = File(...),
    garment_image: UploadFile = File(...),
    garment_type: str = "auto",
):
    """Fashn.ai IDM-VTON v1.6 기반 가상 피팅 – CDN URL 직접 반환"""
    start_time = time.time()

    # 임시 파일로 저장 (Fashn API에 base64 전송용)
    u_bytes = await user_image.read()
    g_bytes = await garment_image.read()

    with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as uf:
        uf.write(u_bytes)
        user_path = uf.name
    with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as gf:
        gf.write(g_bytes)
        garment_path = gf.name

    try:
        print(f"🚀 Try-on request: category={garment_type}")
        fashn_result = await fashn.try_on(user_path, garment_path, garment_type)
    finally:
        # 임시 파일 즉시 삭제
        os.unlink(user_path)
        os.unlink(garment_path)

    if not fashn_result.get("success"):
        return JSONResponse(status_code=500, content={"success": False, "error": fashn_result.get("error")})

    output_url = fashn_result.get("output_url")
    if not output_url:
        return JSONResponse(status_code=500, content={"success": False, "error": "No output image"})

    processing_time = time.time() - start_time
    print(f"✅ Done in {processing_time:.1f}s → {output_url}")

    return TryOnResponse(
        result_image_url=output_url,        # CDN URL 직접 반환
        processing_time=round(processing_time, 2),
        confidence=fashn_result.get("confidence", 0.99),
        metadata=fashn_result.get("metadata", {}),
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8001)
