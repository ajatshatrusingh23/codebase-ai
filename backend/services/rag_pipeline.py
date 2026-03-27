import os
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough
from services.vector_store import VectorStoreService

class RAGPipeline:
    def __init__(self):
        self.vector_store = VectorStoreService()
        self.llm = ChatGroq(
            model="llama-3.1-8b-instant",
            api_key=os.getenv("GROQ_API_KEY", "dummy"),
            temperature=0.2
        )
        
        # System prompt for codebase answering
        self.qa_prompt = ChatPromptTemplate.from_messages([
            ("system", """You are an expert software engineer and assistant. 
Use the provided context (which contains code snippets from the user's repository) to answer the user's question.
If the answer is not contained in the context, say "I don't have enough information in the provided repository context to answer this."

Context format:
----
Filename: <path> (Chunk <id>)
<content>
----

Context:
{context}
"""),
            ("human", "{question}")
        ])
        
        # Format the retrieved documents into a simple string
        self.format_docs = lambda docs: "\n\n".join(
            f"----\nFilename: {doc.metadata.get('file_path', 'unknown')} (Chunk {doc.metadata.get('chunk_id', 'unknown')})\n{doc.page_content}\n----"
            for doc in docs
        )

    async def aask_question(self, session_id: str, question: str):
        """
        Stream the answer using Langchain expression language (LCEL).
        Also returns the context sources via metadata.
        """
        # 1. Retrieve raw documents
        retriever = self.vector_store.get_retriever(session_id, k=5)
        docs = retriever.invoke(question)
        
        # Extract unique sources to return alongside the answer
        sources = []
        seen = set()
        for doc in docs:
            fp = doc.metadata.get("file_path", "")
            if fp not in seen:
                seen.add(fp)
                sources.append({
                    "file_path": fp,
                    "relevance": 0.95 # Mock score since retriever doesn't return scores directly. We could use similarity_search.
                })

        # 2. Build the chain
        chain = (
            {"context": lambda x: self.format_docs(docs), "question": RunnablePassthrough()}
            | self.qa_prompt
            | self.llm
            | StrOutputParser()
        )
        
        # 3. Stream back
        # We can yield chunks for FastAPI's StreamingResponse
        # Note: the user might want a single JSON response with sources AND streaming text.
        # But SSE (Server-Sent Events) is best. For now we will just return a structured object for simplicity if streaming is too complex to mock on the frontend.
        # Wait, the mock in Phase 1 just expects a JSON response with `answer` and `sources` for a simple fetch, or streaming.
        
        answer = await chain.ainvoke(question)
        
        return {
            "answer": answer,
            "sources": sources
        }

    async def aexplain_file(self, session_id: str, file_path: str, context: str):
        """
        Explain a specific file. We don't even need RAG here, just the LLM if we have the file content.
        But we can just pass the context directly to the LLM.
        """
        explain_prompt = ChatPromptTemplate.from_messages([
            ("system", "You are an expert developer. Explain the following code file concisely. Focus on its purpose, inputs/outputs, and key logic.\n\nFile: {file_path}\n\nCode:\n{context}"),
            ("human", "Please explain this file.")
        ])
        
        chain = explain_prompt | self.llm | StrOutputParser()
        explanation = await chain.ainvoke({"file_path": file_path, "context": context})
        
        return {
            "explanation": explanation,
            "relevant_snippets": []
        }
