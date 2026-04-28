# AntiGravity — Autonomous AI Testing & Security Agent Platform

![AntiGravity Banner](https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=2000)

**AntiGravity** is an enterprise-grade autonomous AI platform designed to crawl, analyze, and stress-test modern web applications. It functions as an autonomous AI engineer capable of identifying bugs, security vulnerabilities, and performance bottlenecks with minimal human intervention.

## 🚀 Key Features

- **Autonomous AI Crawler**: Intelligently maps application architecture and user flows.
- **Multi-Agent Swarm**: Specialized agents for QA, Security, Performance, and Accessibility.
- **Security Engine**: Deep scanning for OWASP Top 10, logic flaws, and API vulnerabilities.
- **Red Team Agent**: Simulates advanced attacker behaviors and privilege escalation.
- **Real-Time Monitoring**: Live WebSocket stream of AI reasoning and scan activity.
- **AI-Generated Reports**: Professional PDF/Markdown exports with root cause analysis.

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React 19, Tailwind CSS v4, Framer Motion, Recharts.
- **Backend**: FastAPI, WebSockets, Celery, Redis.
- **AI/ML**: Google Gemini 1.5 Pro, LangChain.
- **Automation**: Playwright.

## 📦 Installation

### Prerequisites
- Python 3.10+
- Node.js 20+
- Redis Server (optional for local dev)

### Backend Setup
```bash
cd server
python -m venv venv
source venv/bin/activate  # venv\Scripts\activate on Windows
pip install -r requirements.txt
python main.py
```

### Frontend Setup
```bash
cd client
npm install
npm run dev
```

## 🏗️ Architecture

```mermaid
graph TD
    Dashboard[Frontend Dashboard] <--> API[FastAPI Backend]
    API <--> Agents[AI Agent Orchestrator]
    Agents --> QAAgent[QA Agent]
    Agents --> SecAgent[Security Agent]
    Agents --> RedTeam[Red Team Agent]
    QAAgent --> Browser[Playwright Engine]
    Browser --> App[Target Application]
```

## 📜 License
MIT License. Created for the Antigravity AI Challenge.
