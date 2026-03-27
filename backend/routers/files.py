import os
from fastapi import APIRouter, HTTPException
from models.schemas import FileTreeResponse, FileNodeModel, FileContentResponse, FileListResponse, FileListModel

router = APIRouter()

@router.get("/tree/{session_id}", response_model=FileTreeResponse)
async def get_file_tree(session_id: str):
    upload_dir = os.getenv("UPLOAD_DIR", "./uploads")
    repo_path = os.path.join(upload_dir, session_id)
    
    if not os.path.exists(repo_path):
        return FileTreeResponse(tree=[])
        
    def build_tree(dir_path: str, base_path: str = "") -> list:
        tree = []
        try:
            entries = sorted(os.listdir(dir_path))
        except Exception:
            return []
            
        for entry in entries:
            if entry.startswith('.') or entry in ['node_modules', '__pycache__', 'venv', '.venv']:
                continue
                
            full_path = os.path.join(dir_path, entry)
            rel_path = os.path.join(base_path, entry) if base_path else entry
            
            if os.path.isdir(full_path):
                tree.append(
                    FileNodeModel(
                        name=entry,
                        path=rel_path,
                        type="directory",
                        children=build_tree(full_path, rel_path)
                    )
                )
            else:
                lang = "plaintext"
                if entry.endswith(".py"): lang = "python"
                elif entry.endswith(".js"): lang = "javascript"
                elif entry.endswith(".ts") or entry.endswith(".tsx"): lang = "typescript"
                elif entry.endswith(".html"): lang = "html"
                elif entry.endswith(".css"): lang = "css"
                elif entry.endswith(".json"): lang = "json"
                elif entry.endswith(".md"): lang = "markdown"

                tree.append(
                    FileNodeModel(
                        name=entry,
                        path=rel_path,
                        type="file",
                        language=lang
                    )
                )
        return tree

    return FileTreeResponse(tree=build_tree(repo_path))


@router.get("/content/{session_id}", response_model=FileContentResponse)
async def get_file_content(session_id: str, path: str):
    upload_dir = os.getenv("UPLOAD_DIR", "./uploads")
    # Prevent path traversal attacks
    if ".." in path or path.startswith("/"):
        raise HTTPException(status_code=400, detail="Invalid path")
        
    file_path = os.path.join(upload_dir, session_id, path)
    
    if not os.path.exists(file_path):
        return FileContentResponse(content="// File content not found on disk", language="plaintext", lines=1)
        
    try:
        with open(file_path, "r", encoding="utf-8") as f:
            content = f.read()
    except Exception as e:
        return FileContentResponse(content=f"// Error reading file: {str(e)}", language="plaintext", lines=1)
    
    lang = "javascript"
    if path.endswith(".py"): lang = "python"
    elif path.endswith(".ts") or path.endswith(".tsx"): lang = "typescript"
    elif path.endswith(".html"): lang = "html"
    elif path.endswith(".css"): lang = "css"
    elif path.endswith(".json"): lang = "json"
    elif path.endswith(".md"): lang = "markdown"

    return FileContentResponse(
        content=content,
        language=lang,
        lines=len(content.split("\n"))
    )
    
@router.get("/list/{session_id}", response_model=FileListResponse)
async def list_files(session_id: str):
    upload_dir = os.getenv("UPLOAD_DIR", "./uploads")
    repo_path = os.path.join(upload_dir, session_id)
    files_list = []
    
    if not os.path.exists(repo_path):
        return FileListResponse(files=[])
        
    for root, dirs, files in os.walk(repo_path):
        dirs[:] = [d for d in dirs if not d.startswith('.') and d not in ['node_modules', '__pycache__', 'venv', '.venv']]
        for file in files:
            if file.startswith('.'):
                continue
            full_path = os.path.join(root, file)
            rel_path = os.path.relpath(full_path, repo_path)
            
            lang = "plaintext"
            if file.endswith(".py"): lang = "python"
            elif file.endswith(".js"): lang = "javascript"
            elif file.endswith(".ts") or file.endswith(".tsx"): lang = "typescript"
            elif file.endswith(".html"): lang = "html"
            elif file.endswith(".css"): lang = "css"
            elif file.endswith(".json"): lang = "json"
            elif file.endswith(".md"): lang = "markdown"
            
            try:
                size = os.path.getsize(full_path)
            except OSError:
                size = 0
                
            files_list.append(FileListModel(path=rel_path, size=size, language=lang))
            
    return FileListResponse(files=files_list)
