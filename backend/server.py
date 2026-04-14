import os
import json
import re
import csv
import io
import uuid
from datetime import datetime, timezone
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import httpx

load_dotenv()

EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY")
COMET_API_KEY = os.environ.get("COMET_API_KEY")
COMET_BASE_URL = "https://api.cometapi.com/v1"

app = FastAPI(title="AI Video Studio API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Request Models ──
class ScriptGenRequest(BaseModel):
    product_name: str
    product_price: str
    offer_link: str = ""

class ContentAnalysisRequest(BaseModel):
    prompt: str
    mode: str

class SmartAnalysisRequest(BaseModel):
    content: str
    instruction: str

class ImageGenRequest(BaseModel):
    prompt: str
    size: str = "1024x1792"

class VideoGenRequest(BaseModel):
    prompt: str
    model: str = "sora-2"
    aspect_ratio: str = "9:16"

class CSVParseRequest(BaseModel):
    csv_text: str


# ── Helpers ──
def extract_json(text: str) -> dict:
    try:
        return json.loads(text)
    except Exception:
        pass
    match = re.search(r'```(?:json)?\s*([\s\S]*?)\s*```', text)
    if match:
        try:
            return json.loads(match.group(1))
        except Exception:
            pass
    match = re.search(r'\{[\s\S]*\}', text)
    if match:
        try:
            return json.loads(match.group())
        except Exception:
            pass
    return {}


async def gemini_generate(prompt: str, system_message: str) -> str:
    from emergentintegrations.llm.chat import LlmChat, UserMessage
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=str(uuid.uuid4()),
        system_message=system_message
    ).with_model("gemini", "gemini-3-flash-preview")
    return await chat.send_message(UserMessage(text=prompt))


async def comet_request(endpoint: str, payload: dict, timeout: int = 180):
    async with httpx.AsyncClient(timeout=timeout) as client:
        resp = await client.post(
            f"{COMET_BASE_URL}{endpoint}",
            headers={
                "Authorization": f"Bearer {COMET_API_KEY}",
                "Content-Type": "application/json"
            },
            json=payload
        )
        resp.raise_for_status()
        return resp.json()


# ── Endpoints ──
@app.get("/api/health")
async def health():
    return {
        "status": "ok",
        "gemini_configured": bool(EMERGENT_LLM_KEY),
        "comet_configured": bool(COMET_API_KEY),
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


@app.post("/api/generate/scripts")
async def generate_scripts(req: ScriptGenRequest):
    system = f"""You are an expert TikTok video director.
PRODUCT: {req.product_name}
PRICE: {req.product_price}
OFFER LINK: {req.offer_link}

Create:
1. 4 video scripts for styles: PROFESSIONAL_F, PROFESSIONAL_M, MILLENNIAL_F, PRODUCT_ONLY
   Each: style, hook, content, isBestFit (boolean)
2. bestStyle: recommended style
3. storyboard: 5 frames (HOOK, FEATURE, FEATURE, PROOF, CTA) each with type, description, imagePrompt, videoPrompt

Return ONLY valid JSON:
{{"bestStyle":"...","scripts":[{{"style":"...","hook":"...","content":"...","isBestFit":true}}],"storyboard":[{{"type":"HOOK","description":"...","imagePrompt":"...","videoPrompt":"..."}}]}}"""
    try:
        result = await gemini_generate(f"Create viral TikTok video plan for: {req.product_name} at {req.product_price}", system)
        data = extract_json(result)
        if not data or "scripts" not in data:
            data = {"scripts": [], "bestStyle": "PRODUCT_ONLY", "storyboard": []}
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/analyze/content")
async def analyze_content(req: ContentAnalysisRequest):
    system = f"""You are a creative director for {req.mode} video production.
Analyze and return a structured storyboard.
Return ONLY valid JSON:
{{"name":"Project Name","description":"Brief description","scenes":[{{"type":"HOOK","description":"...","imagePrompt":"...","videoPrompt":"..."}}]}}"""
    try:
        result = await gemini_generate(req.prompt, system)
        data = extract_json(result)
        if not data or "scenes" not in data:
            data = {"name": "Untitled", "description": "", "scenes": []}
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/smart/analyze")
async def smart_analyze(req: SmartAnalysisRequest):
    system = "You are an expert AI content editor. Provide direct, actionable responses."
    try:
        result = await gemini_generate(
            f"Content:\n{req.content}\n\nInstruction: {req.instruction}",
            system
        )
        return {"result": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/generate/image")
async def generate_image(req: ImageGenRequest):
    try:
        result = await comet_request("/images/generations", {
            "model": "gpt-image-1",
            "prompt": req.prompt,
            "n": 1,
            "size": req.size
        })
        if "data" in result and len(result["data"]) > 0:
            item = result["data"][0]
            url = item.get("url", "")
            if not url and item.get("b64_json"):
                url = f"data:image/png;base64,{item['b64_json']}"
            return {"url": url}
        return {"url": "", "error": "No image generated"}
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=e.response.status_code, detail=f"CometAPI: {e.response.text}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/generate/video")
async def generate_video(req: VideoGenRequest):
    try:
        payload = {
            "model": req.model,
            "messages": [{"role": "user", "content": req.prompt}]
        }
        result = await comet_request("/chat/completions", payload, timeout=300)
        video_url = ""
        if "choices" in result:
            for choice in result.get("choices", []):
                msg = choice.get("message", {})
                content = msg.get("content", "")
                if content and ("http" in content or content.startswith("data:")):
                    video_url = content
                    break
        return {"video_url": video_url, "raw_response": result}
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=e.response.status_code, detail=f"CometAPI: {e.response.text}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/parse/csv")
async def parse_csv_endpoint(req: CSVParseRequest):
    lines = [l for l in req.csv_text.split('\n') if l.strip()]
    if len(lines) < 2:
        return {"products": []}

    products = []
    delimiter = '\t' if '\t' in lines[0] else ','

    for i, line in enumerate(lines[1:], 1):
        if delimiter == ',':
            reader = csv.reader(io.StringIO(line))
            cols = next(reader, [])
        else:
            cols = [c.strip() for c in line.split('\t')]

        if len(cols) >= 7:
            products.append({
                "id": cols[0].strip() or f"prod-{i}",
                "name": cols[1].strip() if len(cols) > 1 else "Unknown",
                "price": cols[2].strip() if len(cols) > 2 else "0",
                "salesVolume": cols[3].strip() if len(cols) > 3 else "0",
                "storeName": cols[4].strip() if len(cols) > 4 else "",
                "commissionRate": cols[5].strip() if len(cols) > 5 else "",
                "commissionAmount": cols[6].strip() if len(cols) > 6 else "",
                "productLink": cols[7].strip() if len(cols) > 7 else "",
                "offerLink": cols[8].strip() if len(cols) > 8 else (cols[7].strip() if len(cols) > 7 else ""),
                "status": "pending",
                "selected": True
            })

    return {"products": products}
