"""
api/index.py
------------
Serverless entrypoint for Vercel deployment of SwiftKart AI.
Exposes the FastAPI 'app' instance from server.py.
"""

import os
import sys

# Add root directory to sys.path so modules (server, app, data) can be resolved
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from server import app
