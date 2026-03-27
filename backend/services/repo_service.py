import os
import shutil
import zipfile
from git import Repo
import uuid
import asyncio

class RepoService:
    def __init__(self, upload_dir: str):
        self.upload_dir = upload_dir
        os.makedirs(self.upload_dir, exist_ok=True)

    def clone_github_repo(self, url: str, session_id: str) -> str:
        repo_path = os.path.join(self.upload_dir, session_id)
        
        # Simple validation, allow .git or not
        if not url.endswith('.git'):
            url += '.git'
            
        Repo.clone_from(url, repo_path, depth=1)
        return repo_path

    def extract_zip(self, zip_path: str, session_id: str) -> str:
        repo_path = os.path.join(self.upload_dir, session_id)
        os.makedirs(repo_path, exist_ok=True)
        
        with zipfile.ZipFile(zip_path, 'r') as zip_ref:
            zip_ref.extractall(repo_path)
            
        # Often ZIP files contain a single root folder wrapping the project
        root_dirs = os.listdir(repo_path)
        if len(root_dirs) == 1:
            single_dir = os.path.join(repo_path, root_dirs[0])
            if os.path.isdir(single_dir):
                return single_dir
                
        return repo_path
    
    def cleanup_repo(self, repo_path: str):
        if os.path.exists(repo_path):
            shutil.rmtree(repo_path, ignore_errors=True)
