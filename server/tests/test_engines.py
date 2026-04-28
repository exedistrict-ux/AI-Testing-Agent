import pytest
from engine.security import SecurityEngine
from engine.performance import PerformanceEngine

def test_security_engine_sqli():
    engine = SecurityEngine()
    findings = engine.analyze_response("Error in your SQL syntax; check the manual...")
    assert len(findings) > 0
    assert findings[0]["type"] == "Information Disclosure"

def test_security_engine_payloads():
    engine = SecurityEngine()
    payloads = engine.generate_payloads("XSS")
    assert "<script>alert(1)</script>" in payloads

def test_performance_engine_scoring():
    # Mock page object
    class MockPage:
        async def evaluate(self, js):
            return {"loadTime": 1500}
    
    engine = PerformanceEngine()
    import asyncio
    metrics = asyncio.run(engine.audit_performance(MockPage()))
    assert metrics["score"] == 100
