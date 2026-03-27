import os
import tiktoken
from langchain_text_splitters import RecursiveCharacterTextSplitter

class CodeChunker:
    def __init__(self, chunk_size=1000, chunk_overlap=200):
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
        
        # Use tiktoken to count exactly how many tokens are in string
        self.tokenizer = tiktoken.get_encoding("cl100k_base")
        
        self.splitter = RecursiveCharacterTextSplitter(
            chunk_size=self.chunk_size,
            chunk_overlap=self.chunk_overlap,
            length_function=self.token_len,
            separators=["\nclass ", "\ndef ", "\nfunction ", "\n\n", "\n", " ", ""]
        )
        
    def token_len(self, text: str) -> int:
        return len(self.tokenizer.encode(text, disallowed_special=()))

    def read_file(self, file_path: str) -> str:
        # Try to read file safely
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                return f.read()
        except UnicodeDecodeError:
            # Fallback for some non-UTF-8 textual files or skip
            try:
                with open(file_path, "r", encoding="latin-1") as f:
                    return f.read()
            except Exception:
                return ""
        except Exception:
            return ""

    def chunk_file(self, file_path: str, repo_path: str):
        content = self.read_file(file_path)
        if not content.strip():
            return []
            
        relative_path = os.path.relpath(file_path, repo_path)
        filename = os.path.basename(file_path)
        
        # Split text into chunks
        text_chunks = self.splitter.split_text(content)
        
        chunks = []
        for i, text in enumerate(text_chunks):
            # Calculate rough line numbers (approximation since LangChain splitter doesn't track lines easily)
            # In a very accurate system, we'd map character index to line number. 
            # We'll use a simple approximation here.
            
            chunks.append({
                "chunk_id": f"{relative_path}_{i}",
                "file_path": relative_path,
                "file_name": filename,
                "content": text,
                "index": i
            })
            
        return chunks
