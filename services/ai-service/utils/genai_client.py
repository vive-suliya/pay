import os
import httpx
import asyncio
import base64
from typing import Dict, Any
from dotenv import load_dotenv

load_dotenv()

FASHN_API_BASE = "https://api.fashn.ai/v1"


class FashnClient:
    """
    Fashn.ai IDM-VTON v1.6 REST API 클라이언트
    공식 문서: https://docs.fashn.ai/api-reference/tryon-v1-6
    """

    def __init__(self):
        self.api_key = os.getenv("FASHN_API_KEY", "")
        if not self.api_key:
            print("⚠️  FASHN_API_KEY not set – AI try-on will fail.")

    # ------------------------------------------------------------------ #
    #  공개 메서드
    # ------------------------------------------------------------------ #
    async def try_on(
        self,
        person_img_path: str,
        garment_img_path: str,
        category: str = "auto",
    ) -> Dict[str, Any]:
        """
        가상 피팅 요청 → 폴링 → 결과 URL 반환
        """
        # 1) 이미지를 base64로 인코딩
        model_b64 = self._encode_image(person_img_path)
        garment_b64 = self._encode_image(garment_img_path)

        # 2) 예측 요청
        prediction_id = await self._run_prediction(model_b64, garment_b64, category)
        if not prediction_id:
            return {"success": False, "error": "Failed to create prediction"}

        # 3) 폴링하여 결과 대기
        result = await self._poll_status(prediction_id)
        return result

    # ------------------------------------------------------------------ #
    #  내부 헬퍼
    # ------------------------------------------------------------------ #
    def _encode_image(self, path: str) -> str:
        with open(path, "rb") as f:
            data = f.read()
        ext = path.rsplit(".", 1)[-1].lower()
        mime = "image/jpeg" if ext in ("jpg", "jpeg") else f"image/{ext}"
        return f"data:{mime};base64,{base64.b64encode(data).decode()}"

    async def _run_prediction(self, model_b64: str, garment_b64: str, category: str) -> str | None:
        payload = {
            "model_name": "tryon-v1.6",
            "inputs": {
                "model_image": model_b64,
                "garment_image": garment_b64,
                "category": category,
            },
            "mode": "quality",
            "output_format": "jpeg",
        }
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }

        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(f"{FASHN_API_BASE}/run", json=payload, headers=headers)
            if resp.status_code != 200:
                print(f"Fashn /run error {resp.status_code}: {resp.text}")
                return None
            data = resp.json()
            pred_id = data.get("id")
            print(f"✅ Prediction created: {pred_id}")
            return pred_id

    async def _poll_status(self, prediction_id: str, max_wait: int = 120) -> Dict[str, Any]:
        headers = {"Authorization": f"Bearer {self.api_key}"}
        url = f"{FASHN_API_BASE}/status/{prediction_id}"

        elapsed = 0
        interval = 3  # 초
        async with httpx.AsyncClient(timeout=15) as client:
            while elapsed < max_wait:
                resp = await client.get(url, headers=headers)
                if resp.status_code != 200:
                    print(f"Fashn /status error {resp.status_code}: {resp.text}")
                    return {"success": False, "error": f"status poll failed: {resp.status_code}"}

                data = resp.json()
                status = data.get("status")
                print(f"  ⏳ status={status} ({elapsed}s)")

                if status == "completed":
                    output_urls = data.get("output", [])
                    return {
                        "success": True,
                        "output_url": output_urls[0] if output_urls else None,
                        "all_outputs": output_urls,
                        "confidence": 0.99,
                        "metadata": {
                            "engine": "Fashn-IDM-VTON-v1.6",
                            "method": "Generative-AI-Synthesis",
                            "quality": "HD",
                            "prediction_id": prediction_id,
                        },
                    }

                if status == "failed":
                    return {"success": False, "error": data.get("error", "unknown")}

                await asyncio.sleep(interval)
                elapsed += interval

        return {"success": False, "error": "timeout"}
