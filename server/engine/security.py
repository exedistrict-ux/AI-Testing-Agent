import re
from typing import List, Dict
import logging

logger = logging.getLogger(__name__)

class SecurityEngine:
    def __init__(self):
        # Common vulnerability patterns
        self.sqli_patterns = [
            r"'.*--",
            r"'.*OR.*'1'='1'",
            r"UNION.*SELECT",
            r"DROP.*TABLE",
        ]
        self.xss_patterns = [
            r"<script>.*</script>",
            r"javascript:.*",
            r"onload=.*",
            r"onerror=.*",
        ]

    def analyze_response(self, response_text: str) -> List[Dict]:
        """
        Analyze a page response for security vulnerabilities.
        """
        findings = []
        
        # 1. SQL Injection Error detection
        sql_errors = [
            "SQL syntax", "mysql_fetch", "PostgreSQL query", "Microsoft OLE DB Provider for SQL Server",
            "Unclosed quotation mark", "Oracle error", "SQLite/JDBCDriver"
        ]
        for error in sql_errors:
            if error.lower() in response_text.lower():
                findings.append({
                    "type": "SQL Injection",
                    "severity": "CRITICAL",
                    "detail": f"Database error pattern found: {error}"
                })
        
        # 2. XSS reflected payload detection
        if "<script>alert(1)</script>" in response_text:
            findings.append({
                "type": "Reflected XSS",
                "severity": "HIGH",
                "detail": "Injected script payload reflected in response body."
            })

        # 3. Sensitive Data Exposure
        if "root:x:0:0" in response_text:
             findings.append({
                "type": "LFI / Sensitive File Exposure",
                "severity": "CRITICAL",
                "detail": "/etc/passwd contents leaked."
            })
            

        return findings

    def generate_payloads(self, vulnerability_type: str) -> List[str]:
        if vulnerability_type == "SQLI":
            return ["' OR '1'='1", "' UNION SELECT 1,2,3--", "admin'--"]
        if vulnerability_type == "XSS":
            return ["<script>alert(1)</script>", "javascript:alert(1)", "<img src=x onerror=alert(1)>"]
        return []

    async def audit_content(self, url: str, content: str, headers: Dict = None, cookies: List = None) -> Dict:
        """
        Perform a comprehensive audit of a URL's content, headers, and cookies.
        """
        findings = self.analyze_response(content)
        
        # 4. Check for Information Disclosure in Meta Tags
        if 'generator' in content.lower():
            findings.append({
                "type": "Information Disclosure",
                "severity": "LOW",
                "detail": "Software version leaked in meta generator tag."
            })

        # 5. Check Security Headers
        if headers:
            required_headers = ["Content-Security-Policy", "X-Frame-Options", "Strict-Transport-Security"]
            for h in required_headers:
                if h not in headers:
                    findings.append({
                        "type": "Missing Security Header",
                        "severity": "MEDIUM",
                        "detail": f"Header {h} is not configured."
                    })

        # 6. Check Cookie Security
        if cookies:
            for cookie in cookies:
                if not cookie.get("secure") or not cookie.get("httpOnly"):
                    findings.append({
                        "type": "Insecure Cookie",
                        "severity": "MEDIUM",
                        "detail": f"Cookie '{cookie.get('name')}' is missing Secure/HttpOnly flags."
                    })
        
        return {
            "url": url,
            "vulnerabilities": findings,
            "risk_score": len(findings) * 10
        }
