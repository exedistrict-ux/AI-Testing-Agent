import json
from typing import Dict
import logging

logger = logging.getLogger(__name__)

class ReportingEngine:
    def __init__(self):
        pass

    def generate_markdown(self, scan_results: Dict) -> str:
        """
        Generate a professional Markdown report from scan findings.
        """
        report = f"# AntiGravity Security Report\n\n"
        report += f"**Target URL**: {scan_results.get('url')}\n"
        report += f"**Status**: {scan_results.get('status')}\n\n"
        
        report += "## 🛡️ Security Findings\n"
        sec = scan_results.get('results', {}).get('security', {})
        for vuln in sec.get('vulnerabilities', []):
            report += f"### [{vuln['severity']}] {vuln['type']}\n"
            report += f"{vuln['description']}\n\n"
            
        report += "## ⚡ Performance Audit\n"
        perf = scan_results.get('results', {}).get('performance', {})
        report += f"**Score**: {perf.get('score')}/100\n"
        for suggestion in perf.get('suggestions', []):
            report += f"- {suggestion}\n"
            
        return report

    def export_json(self, scan_results: Dict, filepath: str):
        with open(filepath, 'w') as f:
            json.dump(scan_results, f, indent=4)
        logger.info(f"Report exported to {filepath}")
