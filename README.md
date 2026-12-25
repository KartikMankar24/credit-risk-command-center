# 🤖 AI-Powered Credit Risk Command Center & Decision Engine

An internal-grade **Unified AI Credit Risk Management & Automated Underwriting Engine** built for digital lenders (e.g., KreditBee, Navi, LendingKart, Paytm Credit).

This project combines a **LightGBM Machine Learning model (Validation AUC: 0.8916)**, **SHAP (SHapley Additive exPlanations)**, **Google Gemini LLM Underwriting Memos**, and a **Node.js + SQLite Database Gateway** into a single, production-ready workstation.

---

## 🌟 Key Architecture & Dual-Mode Engine

```text
+------------------------------------+        +-----------------------------------+        +----------------------------------+
|      Vanilla JS / HTML5 UI         |  --->  |    Node.js Gateway (Port 4321)    |  --->  |  FastAPI Python AI (Port 8000)   |
| (What-if Sim, Underwriter Profile) |        | (SQLite DB, Proxy, Offline HA)    |        | (LightGBM, SHAP, Gemini LLM)     |
+------------------------------------+        +-----------------------------------+        +----------------------------------+
```

### Dual Execution Modes

1. **Full Enterprise AI Mode (Default)**:
   - Runs the FastAPI Python server (`backend/main.py`) for real-time LightGBM predictions, SHAP attribution, and Gemini AI underwriting memos.
   - Proxied seamlessly through the Node.js Gateway (`credit-risk-command-center/tools/server.mjs`) on port 4321.

2. **Standalone / Offline Gateway Mode**:
   - Runs purely on Node.js and SQLite without requiring Python or external APIs.
   - If the FastAPI AI service is offline, the gateway proxy automatically falls back to deterministic heuristic scoring without UI disruption.

---

## 🚀 Quick Start (One-Command Unified Launcher)

 launch the application using the root launcher:

```powershell
# Launch Full AI Microservices Mode (Python FastAPI on 8000 + Node Gateway on 4321)
python start_app.py

# Launch Standalone Offline Mode (Node Gateway on 4321 only)
python start_app.py --mode offline

# Run All Integration Tests
python start_app.py --test
```

---

## 📂 Consolidated Project Structure

```text
├── start_app.py             # 🚀 Unified cross-platform launcher (Full & Offline modes)
│
├── backend/                  # 🤖 Python AI Microservice (Port 8000)
│   ├── main.py              # FastAPI server (/predict, /explain, /memo)
│   ├── train.py             # LightGBM training pipeline (307,511 records)
│   ├── test_api.py          # Backend integration test suite
│   ├── requirements.txt     # Python dependencies (FastAPI, LightGBM, SHAP, etc.)
│   └── models/
│       └── credit_model.pkl # Trained LightGBM binary (AUC 0.8916)
│
├── credit-risk-command-center/ # 🌐 Frontend & Node.js SQLite Gateway (Port 4321)
│   ├── tools/
│   │   └── server.mjs       # Gateway proxy server & SQLite DB manager
│   ├── js/
│   │   └── modules/
│   │       ├── ai-underwriter.js # Gateway proxy client & offline fallback
│   │       ├── profile.js        # Customer 360 & memo trigger
│   │       └── decision.js       # What-if simulator logic
│   ├── pages/               # Application UI screens
│   └── package.json         # Node dependencies
│
├── Dataset/                  # 📊 Home Credit Default Risk Dataset (307,511 records)
│   └── home-credit-default-risk.zip
│
└── PM-Documentation/        # 📑 Product Management & System Specs
    └── AI-Credit-Risk-Decision-Engine_PM-Documentation_v1.0.docx
```

---

## 📊 Model Evaluation Summary

| Metric | Score |
| :--- | :--- |
| **Dataset Size** | 307,511 applicant rows |
| **Validation AUC** | **0.8916** |
| **Validation Accuracy** | **93.39%** (at 15% threshold) |
| **Explainability** | SHAP (`TreeExplainer`) |
| **LLM Memo Generator** | Google Gemini 1.5 Flash API |
