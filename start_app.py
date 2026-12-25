#!/usr/bin/env python3
"""
=============================================================================
 🚀 Unified Dual-Mode Engine Launcher — Credit Risk Command Center
=============================================================================

This script launches the complete enterprise Credit Risk Command Center:

  • Mode 'full' (Default):
      1. Starts Python FastAPI AI Engine (Port 8000) -> LightGBM ML + SHAP + Gemini LLM
      2. Starts Node.js Gateway & Database (Port 4321) -> SQLite DB & Frontend
      3. Launches browser to http://localhost:4321

  • Mode 'offline':
      1. Starts Node.js Gateway & Database (Port 4321) only
      2. Uses local heuristic fallback engine if Python AI service is absent

Usage:
  python start_app.py              # Full AI microservices mode
  python start_app.py --mode offline # Offline standalone mode
  python start_app.py --test       # Run backend & gateway test suites
=============================================================================
"""

import sys
import os
import time
import subprocess
import argparse
import webbrowser
import socket

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(ROOT_DIR, "backend")
FRONTEND_DIR = os.path.join(ROOT_DIR, "credit-risk-command-center")

def is_port_in_use(port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        return s.connect_ex(('127.0.0.1', port)) == 0

def run_tests():
    print("\n🔍 Running Integration Tests...")
    print("=" * 60)
    
    # 1. Test Python Backend
    py_test = os.path.join(BACKEND_DIR, "test_api.py")
    if os.path.exists(py_test):
        print("\n--- Python Backend Test Suite ---")
        res = subprocess.run([sys.executable, py_test], cwd=BACKEND_DIR)
        if res.returncode != 0:
            print("❌ Python backend tests failed!")
            sys.exit(1)
    
    # 2. Test Node.js Gateway
    print("\n--- Node.js Gateway Logic Tests ---")
    npm_cmd = "npm.cmd" if os.name == "nt" else "npm"
    res = subprocess.run([npm_cmd, "test"], cwd=FRONTEND_DIR)
    if res.returncode != 0:
        print("❌ Node gateway tests failed!")
        sys.exit(1)

    print("\n✅ All test suites passed successfully!")

def main():
    parser = argparse.ArgumentParser(description="Credit Risk Command Center Unified Launcher")
    parser.add_argument("-m", "--mode", choices=["full", "offline"], default="full",
                        help="Execution mode: 'full' (FastAPI + Node Gateway) or 'offline' (Node Gateway only)")
    parser.add_argument("-t", "--test", action="store_true", help="Run integration test suite")
    parser.add_argument("--no-browser", action="store_true", help="Do not auto-open browser")
    args = parser.parse_args()

    if args.test:
        run_tests()
        return

    print("=" * 70)
    print(" 🤖 Enterprise Credit Risk Command Center — Unified Engine Launcher")
    print("=" * 70)
    print(f" Target Mode : {args.mode.upper()}")
    print(f" Working Dir : {ROOT_DIR}")

    processes = []

    try:
        # Step 1: Start Python FastAPI AI Backend (if mode == 'full')
        if args.mode == "full":
            if is_port_in_use(8000):
                print("\n[AI Engine] Port 8000 already in use (assuming FastAPI server is active).")
            else:
                print("\n⚡ [1/2] Starting FastAPI AI Engine (Port 8000)...")
                py_cmd = [sys.executable, "-m", "uvicorn", "main:app", "--host", "127.0.0.1", "--port", "8000"]
                py_proc = subprocess.Popen(py_cmd, cwd=BACKEND_DIR)
                processes.append(py_proc)
                time.sleep(2.5)  # Wait for FastAPI startup

        # Step 2: Start Node.js Gateway & Database
        if is_port_in_use(4321):
            print("\n[Node Gateway] Port 4321 is already in use. Please free port 4321.")
        else:
            print(f"\n🚀 [{'2/2' if args.mode == 'full' else '1/1'}] Starting Node.js Gateway & Database (Port 4321)...")
            node_cmd = ["node", "tools/server.mjs"]
            node_proc = subprocess.Popen(node_cmd, cwd=FRONTEND_DIR)
            processes.append(node_proc)
            time.sleep(2.0)  # Wait for SQLite ingestion check & server bind

        print("\n" + "=" * 70)
        print(" SUCCESS: Command Center is live!")
        print(" 🌐 Application URL : http://localhost:4321")
        if args.mode == "full":
            print(" 🤖 AI Microservice : http://127.0.0.1:8000 (FastAPI + LightGBM + SHAP)")
        else:
            print(" 🛡️ Engine Status    : Standalone Gateway Mode (Local Heuristic Fallback)")
        print("=" * 70)
        print(" Press Ctrl+C to stop all servers cleanly.\n")

        if not args.no_browser:
            webbrowser.open("http://localhost:4321")

        # Keep parent script running to monitor child processes
        while True:
            time.sleep(1)
            for proc in processes:
                if proc.poll() is not None:
                    print(f"⚠️ Process {proc.args} exited with code {proc.returncode}")
                    break

    except KeyboardInterrupt:
        print("\n🛑 Shutting down servers cleanly...")
        for proc in processes:
            try:
                proc.terminate()
                proc.wait(timeout=3)
            except Exception:
                proc.kill()
        print("✅ Shutdown complete.")

if __name__ == "__main__":
    main()
