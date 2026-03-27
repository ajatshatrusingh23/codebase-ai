from fastapi import APIRouter, UploadFile, File, BackgroundTasks, HTTPException
import uuid
import asyncio
import os
from typing import Optional
from models.schemas import GithubUploadRequest, UploadResponse, JobStatusResponse, ProcessingStepModel
from services.repo_service import RepoService
from services.chunker import CodeChunker
from services.vector_store import VectorStoreService
from utils.file_matcher import get_all_valid_files

router = APIRouter()

# Mock memory store for jobs
from typing import Dict, Any
job_store: Dict[str, Any] = {}

@router.post("/github", response_model=UploadResponse)
async def upload_github(request: GithubUploadRequest, background_tasks: BackgroundTasks):
    if "github.com" not in str(request.url):
        raise HTTPException(status_code=400, detail="Invalid GitHub repository URL")
    
    job_id = f"job-{uuid.uuid4().hex[:8]}"
    session_id = request.session_id or f"sess-{uuid.uuid4().hex[:8]}"
    
    # Initialize job in store
    job_store[job_id] = {
        "job_id": job_id,
        "status": "processing",
        "steps": [
            {"name": "Cloning repository", "status": "running"},
            {"name": "Chunking files", "status": "pending"},
            {"name": "Generating embeddings", "status": "pending"},
            {"name": "Storing in Vector DB", "status": "pending"}
        ],
        "progress": 10,
        "file_count": 0,
        "chunk_count": 0,
        "error": None
    }
    
    background_tasks.add_task(process_job, job_id, session_id, "github", url=str(request.url))
    return UploadResponse(session_id=session_id, status="processing", job_id=job_id)

@router.post("/zip", response_model=UploadResponse)
async def upload_zip(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    if not file.filename.endswith(".zip"):
        raise HTTPException(status_code=400, detail="Only ZIP files are supported")
        
    job_id = f"job-{uuid.uuid4().hex[:8]}"
    session_id = f"sess-{uuid.uuid4().hex[:8]}"
    
    # Save uploaded zip file
    upload_dir = os.getenv("UPLOAD_DIR", "./uploads")
    os.makedirs(upload_dir, exist_ok=True)
    temp_zip_path = os.path.join(upload_dir, f"{job_id}.zip")
    
    with open(temp_zip_path, "wb") as buffer:
        import shutil
        shutil.copyfileobj(file.file, buffer)
    
    job_store[job_id] = {
        "job_id": job_id,
        "status": "processing",
        "steps": [
            {"name": "Extracting ZIP", "status": "running"},
            {"name": "Chunking files", "status": "pending"},
            {"name": "Generating embeddings", "status": "pending"},
            {"name": "Storing in Vector DB", "status": "pending"}
        ],
        "progress": 10,
        "file_count": 0,
        "chunk_count": 0,
        "error": None
    }
    
    background_tasks.add_task(process_job, job_id, session_id, "zip", file_path=temp_zip_path)
    return UploadResponse(session_id=session_id, status="processing", job_id=job_id)

@router.get("/status/{job_id}", response_model=JobStatusResponse)
async def get_status(job_id: str):
    if job_id not in job_store:
        raise HTTPException(status_code=404, detail="Job not found")
    return job_store[job_id]

def process_job(job_id: str, session_id: str, type: str, url: Optional[str] = None, file_path: Optional[str] = None):
    try:
        first_step = "Cloning repository" if type == "github" else "Extracting ZIP"
        
        # Initialize services
        upload_dir = os.getenv("UPLOAD_DIR", "./uploads")
        repo_service = RepoService(upload_dir)
        chunker = CodeChunker()
        vector_store = VectorStoreService()
        
        # Step 1: Clone or Extract
        if type == "github":
            repo_path = repo_service.clone_github_repo(url, session_id)
        else:
            repo_path = repo_service.extract_zip(file_path, session_id)
            # Cleanup temp zip
            if os.path.exists(file_path):
                os.remove(file_path)
                
        # Get all valid files
        valid_files = get_all_valid_files(repo_path)
        
        if job_id in job_store:
            job_store[job_id]["progress"] = 30
            job_store[job_id]["file_count"] = len(valid_files)
            job_store[job_id]["steps"][0] = {"name": first_step, "status": "done", "detail": f"({len(valid_files)} files)"}
            job_store[job_id]["steps"][1]["status"] = "running"
            
        # Step 2: Chunk files
        all_chunks = []
        for f in valid_files:
            file_chunks = chunker.chunk_file(f, repo_path)
            all_chunks.extend(file_chunks)
            
        # Simulate slight delay so UI isn't instantaneous
        import time
        time.sleep(0.5)
            
        if job_id in job_store:
            job_store[job_id]["progress"] = 60
            job_store[job_id]["chunk_count"] = len(all_chunks)
            job_store[job_id]["steps"][1] = {"name": "Chunking files", "status": "done", "detail": f"({len(all_chunks)} chunks)"}
            job_store[job_id]["steps"][2]["status"] = "running"
            
        # Step 3 & 4: Store in Vector DB
        # OpenAIEmbeddings automatically batches requests
        if all_chunks:
            # We combine steps 3 & 4 visually
            if job_id in job_store:
                job_store[job_id]["progress"] = 85
                job_store[job_id]["steps"][2] = {"name": "Generating embeddings", "status": "running"}
                job_store[job_id]["steps"][3] = {"name": "Storing in Vector DB", "status": "running"}
                
            # Store in ChromaDB using session_id as the collection name
            # We use session_id because we return it to the client to use in future query requests
            
            stored_count = vector_store.store_chunks(session_id, all_chunks)
            
            if job_id in job_store:
                job_store[job_id]["progress"] = 100
                job_store[job_id]["status"] = "completed"
                job_store[job_id]["steps"][2] = {"name": "Generating embeddings", "status": "done"}
                job_store[job_id]["steps"][3] = {"name": "Storing in Vector DB", "status": "done", "detail": f"({stored_count} vectors)"}
        else:
            if job_id in job_store:
                job_store[job_id]["progress"] = 100
                job_store[job_id]["status"] = "completed"
                job_store[job_id]["steps"][2] = {"name": "Generating embeddings", "status": "done"}
                job_store[job_id]["steps"][3] = {"name": "Storing in Vector DB", "status": "done", "detail": "(0 vectors)"}
            
    except Exception as e:
        if job_id in job_store:
            job_store[job_id]["status"] = "error"
            job_store[job_id]["error"] = str(e)
            # Mark running steps as error
            for step in job_store[job_id]["steps"]:
                if step["status"] == "running":
                    step["status"] = "error"
                    step["detail"] = str(e)
