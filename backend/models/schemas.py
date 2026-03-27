from pydantic import BaseModel, Field, HttpUrl
from typing import List, Optional

class GithubUploadRequest(BaseModel):
    url: HttpUrl
    session_id: Optional[str] = None

class UploadResponse(BaseModel):
    session_id: str
    status: str
    job_id: str

class ProcessingStepModel(BaseModel):
    name: str
    status: str
    detail: Optional[str] = None

class JobStatusResponse(BaseModel):
    job_id: str
    status: str
    steps: List[ProcessingStepModel]
    progress: int
    file_count: int = 0
    chunk_count: int = 0
    error: Optional[str] = None

class ChatMessageModel(BaseModel):
    role: str
    content: str

class QueryRequest(BaseModel):
    question: str
    session_id: str
    conversation_history: List[ChatMessageModel] = []

class SourceCitationModel(BaseModel):
    file_path: str
    file_name: str
    chunk: str
    relevance_score: float
    start_line: int
    end_line: int

class QueryResponse(BaseModel):
    answer: str
    sources: List[SourceCitationModel]
    tokens_used: int

class ExplainFileRequest(BaseModel):
    session_id: str
    file_path: str

class ExplainFileResponse(BaseModel):
    explanation: str
    summary: str
    key_functions: List[str]

class FileNodeModel(BaseModel):
    name: str
    path: str
    type: str
    language: Optional[str] = None
    children: Optional[List['FileNodeModel']] = None

class FileTreeResponse(BaseModel):
    tree: List[FileNodeModel]

class FileContentResponse(BaseModel):
    content: str
    language: str
    lines: int

class FileListModel(BaseModel):
    path: str
    size: int
    language: str

class FileListResponse(BaseModel):
    files: List[FileListModel]
