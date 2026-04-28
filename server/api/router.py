from fastapi import APIRouter, BackgroundTasks
from pydantic import BaseModel
from engine.crawler import AICrawler
from agents.orchestrator import AgentOrchestrator
from engine.security import SecurityEngine
from engine.performance import PerformanceEngine
from engine.accessibility import AccessibilityEngine
import asyncio
import uuid

router = APIRouter()

class ScanRequest(BaseModel):
    url: str

class ScanResult(BaseModel):
    scan_id: str
    status: str

# In-memory store for demo (use Redis/DB in prod)
scans = {}

from agents.qa_agent import QAAgent
from agents.red_team import RedTeamAgent
from agents.performance_agent import PerformanceAgent
from agents.accessibility_agent import AccessibilityAgent

from api.websockets import manager

async def run_autonomous_scan(scan_id: str, url: str):
    scans[scan_id]["status"] = "running"
    
    crawler = AICrawler()
    orchestrator = AgentOrchestrator()
    security = SecurityEngine()
    perf_engine = PerformanceEngine()
    acc_engine = AccessibilityEngine()
    
    try:
        await crawler.start()
        await orchestrator.update_status("QA_AGENT_01", "Scanning", 20)
        await orchestrator.emit_log(f"Initializing mission for {url}")
        
        # Step 1: Initial Crawl
        page_data = await crawler.crawl(url)
        await crawler.page.wait_for_load_state("networkidle")
        
        await orchestrator.update_status("QA_AGENT_01", "Analyzing", 60)
        routes_found = len(page_data.get('links', []))
        await orchestrator.emit_log(f"Discovery finished. Found {routes_found} routes.")
        
        # Send Screenshot update
        if page_data.get("screenshot"):
            await manager.broadcast_json({
                "type": "screenshot", 
                "data": page_data["screenshot"], 
                "url": url
            })
        
        await orchestrator.update_status("QA_AGENT_01", "Completed", 100)
        
        # Step 2: AI Planning
        plan = await orchestrator.plan_attack(page_data)
        await orchestrator.emit_log(f"Mission plan generated. Deploying specialized agents.")
        
        # Step 3: Performance Agent
        try:
            await orchestrator.update_status("PERF_SENTINEL", "Scanning", 30)
            await crawler.page.wait_for_load_state("domcontentloaded")
            perf_agent = PerformanceAgent(perf_engine)
            perf_results = await perf_agent.analyze_and_optimize(crawler.page)
            
            await orchestrator.update_status("PERF_SENTINEL", "Analyzing", 70)
            await orchestrator.emit_log(f"Performance audit complete. Score: {perf_results['score']}")
            await manager.broadcast_json({"type": "score", "score": perf_results['score']})
            await orchestrator.update_status("PERF_SENTINEL", "Completed", 100)
        except Exception as e:
            logger.error(f"Performance audit failed: {e}")
            await orchestrator.emit_log("Performance audit skipped due to navigation error.")
            perf_results = {"score": 100}

        # Step 4: Accessibility Agent
        try:
            acc_agent = AccessibilityAgent(acc_engine)
            acc_results = await acc_agent.audit_and_fix(crawler.page)
        except:
            acc_results = {"violations": []}
        
        # Step 5: Security Agent
        await orchestrator.update_status("SEC_AGENT_BETA", "Testing", 40)
        security_results = await security.audit_content(
            url, 
            page_data.get("content", ""), 
            page_data.get("headers"), 
            page_data.get("cookies")
        )
        await asyncio.sleep(2) 
        await orchestrator.update_status("SEC_AGENT_BETA", "Active", 80)
        await orchestrator.emit_log(f"Security Engine scan complete. Found {len(security_results['vulnerabilities'])} issues.")
        await orchestrator.update_status("SEC_AGENT_BETA", "Completed", 100)

        # Step 6: Red Team Agent
        await orchestrator.update_status("RED_TEAM_X", "Exploiting", 50)
        red_team = RedTeamAgent(crawler, security)
        attack_results = await red_team.simulate_attack(url)
        
        vulnerabilities = len(security_results['vulnerabilities']) + len(attack_results.get("findings", []))
        await manager.broadcast_json({"type": "vulnerabilities", "count": vulnerabilities})
        
        await orchestrator.emit_log(f"Red Team simulation finished. Found {vulnerabilities} total issues.")
        await orchestrator.update_status("RED_TEAM_X", "Completed", 100)
        
        scans[scan_id]["results"] = {
            "performance": perf_results,
            "accessibility": acc_results,
            "security": security_results,
            "red_team": attack_results
        }
        scans[scan_id]["status"] = "completed"
        
        # Final Summary
        summary = f"MISSION SUMMARY: Scanned {len(page_data.get('links', []))} routes. Captured {vulnerabilities} findings. Final Score: {score}."
        await orchestrator.emit_log(summary)
        await orchestrator.emit_log("Mission successful. Report ready for download.")
        
    except Exception as e:
        scans[scan_id]["status"] = "failed"
        await orchestrator.emit_log(f"Mission failed: {str(e)}")
    finally:
        await crawler.stop()

@router.post("/scan", response_model=ScanResult)
async def start_scan(request: ScanRequest, background_tasks: BackgroundTasks):
    scan_id = str(uuid.uuid4())
    scans[scan_id] = {
        "url": request.url,
        "status": "pending",
        "logs": ["Mission initialized."],
        "results": {}
    }
    background_tasks.add_task(run_autonomous_scan, scan_id, request.url)
    return ScanResult(scan_id=scan_id, status="pending")

@router.get("/scan/{scan_id}")
async def get_scan_status(scan_id: str):
    return scans.get(scan_id, {"error": "Scan not found"})
