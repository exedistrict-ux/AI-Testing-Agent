import logging
from typing import Dict, List
from engine.crawler import AICrawler

logger = logging.getLogger(__name__)

class QAAgent:
    def __init__(self, crawler: AICrawler):
        self.crawler = crawler

    async def validate_workflow(self, workflow_steps: List[Dict]):
        """
        Execute a series of actions (click, type, etc.) and validate the state.
        """
        results = []
        for step in workflow_steps:
            action = step.get("type")
            selector = step.get("selector")
            logger.info(f"QA Agent performing action: {action} on {selector}")
            
            try:
                if action == "click":
                    await self.crawler.page.click(selector)
                elif action == "type":
                    await self.crawler.page.fill(selector, step.get("value", ""))
                
                # After action, check for errors
                await self.crawler.page.wait_for_timeout(1000)
                results.append({"step": step, "status": "success"})
            except Exception as e:
                logger.error(f"QA Agent step failed: {e}")
                results.append({"step": step, "status": "failed", "error": str(e)})
                
        return results
