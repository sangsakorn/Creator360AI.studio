# AI Video & Content Studio - PRD

## Original Problem Statement
ตรวจสอบข้อมูล โค้ด และสรุปสถานะโปรเจค + แก้ไขให้ทำงานได้ + ปรับ UI ใหม่ + เพิ่ม CometAPI Integration

## Architecture
- **Backend**: FastAPI (Python) at `/app/backend/`
  - Gemini text generation via `emergentintegrations` library (Emergent Universal Key)
  - CometAPI for image generation (gpt-image-1) and video generation (sora-2)
  - CSV parsing for product data
- **Frontend**: Vite + React 19 (TypeScript) at `/app/frontend/`
  - 5 Studio Modes: Promo, Story, Smart Lab, Assets, Assembly
  - Phosphor Icons, Clash Display + Satoshi fonts
  - Cinematic Orange (#FF5C00) dark theme

## User Personas
- Thai content creators making TikTok promotional videos
- Video producers needing AI-assisted storyboarding
- E-commerce sellers generating product video content

## Core Requirements
1. CSV product import and batch video production (Promo Studio)
2. AI story analysis with scene generation (Story Engine)
3. Video generation via CometAPI (Smart Lab)
4. Concept image generation (Asset Library)
5. Timeline editing and assembly (Narrative Assembly)

## What's Been Implemented (2026-04-14)
- [x] Full project restructure from single Vite app to Emergent Platform architecture
- [x] FastAPI backend with 6 API endpoints (health, scripts, content, smart, image, video, csv)
- [x] Gemini integration via emergentintegrations for text/script generation
- [x] CometAPI integration for image and video generation
- [x] New Cinematic Orange UI theme with Clash Display + Satoshi fonts
- [x] All 5 Studio modes working with data-testid attributes
- [x] Phosphor Icons throughout the UI
- [x] Testing: 100% pass rate (backend, frontend, integration)

## API Keys Configuration
- EMERGENT_LLM_KEY in `/app/backend/.env` (Gemini text generation)
- COMET_API_KEY in `/app/backend/.env` (CometAPI image + video)

## Prioritized Backlog
### P0 (Critical)
- None remaining

### P1 (High)
- Video generation refinement (CometAPI Veo 3.1 model testing)
- Error handling UI improvements for failed generations
- Thai language localization for all UI text

### P2 (Medium)
- MongoDB persistence for projects (currently localStorage)
- User authentication
- Export/Download all generated assets as zip
- Google Drive sync integration
- Video trimming and transitions in Assembly mode

## Next Tasks
1. Test CometAPI video generation with different models (Veo 3, Sora 2, Kling)
2. Add video model selector dropdown in Smart Lab
3. Implement MongoDB storage for projects/videos
4. Add Thai language toggle for UI
