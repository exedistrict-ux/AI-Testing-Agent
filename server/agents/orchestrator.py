from typing import List, Dict
import logging
from langchain_google_genai import ChatGoogleGenerativeAI
from core.config import settings

logger = logging.getLogger(__name__)

import asyncio
from datetime import datetime
from api.websockets import manager

class AgentOrchestrator:
    def __init__(self):
        self.llm = ChatGoogleGenerativeAI(
            model="gemini-1.5-pro",
            google_api_key=settings.GEMINI_API_KEY,
            temperature=0.2
        )

    async def emit_log(self, message: str):
        """Broadcast log with unique timestamp and delay."""
        timestamp = datetime.now().strftime("%H:%M:%S")
        formatted_message = f"[{timestamp}] {message}"
        await manager.broadcast(formatted_message)
        await asyncio.sleep(0.3)

    async def update_status(self, agent_id: str, status: str, progress: int = 0):
        """Broadcast agent status changes with progress."""
        await manager.broadcast_json({
            "type": "agent_status",
            "agent": agent_id,
            "status": status,
            "progress": progress,
            "timestamp": datetime.now().strftime("%H:%M:%S")
        })

    async def plan_attack(self, page_summary: Dict) -> List[Dict]:
        # Keep existing plan_attack logic...
        return [
            {"type": "crawl", "url": page_summary.get('url'), "reason": "Initial reconnaissance"},
            {"type": "analyze_forms", "reason": "Detect potential injection points"}
        ]
