from fastapi import APIRouter, HTTPException
from models.schemas import QueryRequest, QueryResponse, SourceCitationModel, ExplainFileRequest, ExplainFileResponse
import asyncio
from services.rag_pipeline import RAGPipeline

router = APIRouter()
rag = RAGPipeline()

@router.post("/ask", response_model=QueryResponse)
async def ask_question(request: QueryRequest):
    try:
        result = await rag.aask_question(request.session_id, request.question)
        
        # Map sources to the SourceCitationModel
        sources = []
        for s in result.get("sources", []):
            sources.append(
                SourceCitationModel(
                    file_path=s.get("file_path", ""),
                    file_name=s.get("file_path", "").split("/")[-1],
                    chunk="", # In a fuller implementation, return the exact chunk text
                    relevance_score=s.get("relevance", 0.0),
                    start_line=1,
                    end_line=100
                )
            )
            
        return QueryResponse(
            answer=result["answer"],
            sources=sources,
            tokens_used=0 # Placeholder or calculate from tiktoken
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/explain-file", response_model=ExplainFileResponse)
async def explain_file(request: ExplainFileRequest):
    try:
        # Mocking the explanation response from RAG for right now 
        # because locating the actual file text requires repo mapping by session_id
        # which isn't currently cleanly persisted between requests in the MVP.
        result = await rag.aexplain_file(request.session_id, request.file_path, "context text placeholder")
        
        return ExplainFileResponse(
            explanation=result["explanation"],
            summary="Extracted via RAGPipeline",
            key_functions=[]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
