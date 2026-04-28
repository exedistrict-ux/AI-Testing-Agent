from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

from api.router import router as api_router

from fastapi.staticfiles import StaticFiles
import os

app = FastAPI(title="AntiGravity API", version="1.0.0")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")

from api.websockets import manager, websocket_endpoint

@app.websocket("/ws/logs/{scan_id}")
async def ws_logs(websocket: WebSocket, scan_id: str):
    await websocket_endpoint(websocket, scan_id)

# Serve Frontend Static Files
if os.path.exists("./static"):
    app.mount("/", StaticFiles(directory="./static", html=True), name="static")

@app.get("/health")
async def health():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
