import os
import uuid
from typing import List, Dict, Any
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma
from langchain_core.documents import Document

class VectorStoreService:
    def __init__(self):
        self.persist_directory = os.getenv("CHROMADB_DIR", "./chroma_db")
        os.makedirs(self.persist_directory, exist_ok=True)
        
        # Initialize HuggingFace embeddings running locally
        # Safe to run without any API key since it runs locally
        self.embeddings = HuggingFaceEmbeddings(
            model_name="all-MiniLM-L6-v2"
        )

    def store_chunks(self, session_id: str, chunks: List[Dict[str, Any]]):
        """
        Takes raw chunks and stores them in a Chroma collection specific to the session/repo.
        We'll use session_id or repo_id as the collection name to isolate contexts.
        """
        documents = []
        for chunk in chunks:
            doc = Document(
                page_content=chunk["content"],
                metadata={
                    "file_path": chunk["file_path"],
                    "file_name": chunk["file_name"],
                    "chunk_id": chunk["chunk_id"],
                    "index": chunk["index"]
                }
            )
            documents.append(doc)
            
        # Create a new Chroma collection for this session
        vector_store = Chroma.from_documents(
            documents=documents,
            embedding=self.embeddings,
            persist_directory=self.persist_directory,
            collection_name=session_id
        )
        vector_store.persist()
        return len(documents)

    def get_retriever(self, session_id: str, k: int = 5):
        """
        Returns a retriever interface for Langchain querying.
        """
        vector_store = Chroma(
            persist_directory=self.persist_directory, 
            embedding_function=self.embeddings,
            collection_name=session_id
        )
        return vector_store.as_retriever(search_kwargs={"k": k})
        
    def similarity_search(self, session_id: str, query: str, k: int = 5):
        """
        Direct similarity search returning documents with scores.
        """
        vector_store = Chroma(
            persist_directory=self.persist_directory, 
            embedding_function=self.embeddings,
            collection_name=session_id
        )
        results = vector_store.similarity_search_with_relevance_scores(query, k=k)
        
        # Format results
        formatted_results = []
        for doc, score in results:
            formatted_results.append({
                "content": doc.page_content,
                "metadata": doc.metadata,
                "score": score
            })
        return formatted_results
