# Codebase RAG Assistant 🧠

An intelligent, production-ready full-stack AI web application that enables you to talk directly to your codebase. Upload a GitHub repository or a ZIP file, and the assistant will index your code. You can then ask natural language questions, explicitly citing the codebase chunks as sources.

![Landing Page Demo](./public/landing-preview.png)

## Features

- **GitHub & ZIP Uploads**: Ingest any React, Python, or standard project folder effortlessly.
- **RAG Pipeline**: Leverages ChromaDB and OpenAI Embeddings + Chat Models `gpt-4o-mini` to provide deeply accurate answers backed by your codebase context.
- **Syntax Highlighting & Code Viewer**: Fully integrated Monaco Editor lets you explore the file tree and codebase within the chat interface.
- **Modern UI**: Next.js 14 App Router backend with TailwindCSS and Framer Motion for beautiful micro-interactions.

---

## 🛠 Tech Stack

### Frontend
- Next.js 14 (App Router)
- React
- Tailwind CSS
- Framer Motion
- Zustand (Global State)
- Monaco Editor (Code Viewer)

### Backend
- FastAPI
- LangChain (Pipeline orchestration)
- OpenAI (`text-embedding-3-small` and `gpt-4o-mini`)
- ChromaDB (Vector Search and Persistent Storage)
- GitPython (Repo Cloning)

---

## 🚀 Getting Started

Ensure you have Node.js and Python 3.10+ installed.

### 1. Set up the Backend
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Create and activate a Virtual Environment:
   ```bash
   python -m venv .venv
   source .venv/bin/activate  # Or .venv\Scripts\activate on Windows
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure Environment Variables:
   Create a `.env` file in the `backend` folder via duplicating `.env.example`:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   CHROMADB_DIR=./chroma_db
   UPLOAD_DIR=./uploads
   ```
5. Run the FastAPI development server:
   ```bash
   uvicorn main:app --reload
   ```

### 2. Set up the Frontend
1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

### 3. Usage
- Go to `http://localhost:3000`
- Paste a GitHub URL (e.g., `https://github.com/tiangolo/fastapi`)
- Wait for the cloning, chunking, and embedding progress checks to complete!
- Start chatting with your newly embedded repository!

## Note on Extensibility
- Replace ChromaDB with Pinecone or Weaviate simply by modifying `services/vector_store.py`.
- To swap out the OpenAI model, update `services/rag_pipeline.py`.

## License
MIT
