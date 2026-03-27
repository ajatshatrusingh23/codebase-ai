import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from dotenv import load_dotenv
load_dotenv()

from routers import upload, query, files
from utils.logger import setup_logger
logger = setup_logger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("🚀 Codebase RAG Assistant starting up...")
    # Initialize ChromaDB connection in later phases
    # Validate environment variables in later phases
    os.makedirs(os.getenv("UPLOAD_DIR", "./uploads"), exist_ok=True)
    yield
    logger.info("🛑 Shutting down...")

app = FastAPI(
    title="Codebase RAG Assistant API",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router, prefix="/api/upload", tags=["Upload"])
app.include_router(query.router, prefix="/api/query", tags=["Query"])
app.include_router(files.router, prefix="/api/files", tags=["Files"])

@app.get("/health")
async def health():
    return {"status": "ok", "version": "1.0.0"}
