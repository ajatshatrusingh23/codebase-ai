import os
import pathspec

IGNORED_DIRS = [
    '.git', '.svn', '.hg', 'node_modules', 'venv', '.venv', 'env', '.env', 
    '__pycache__', 'dist', 'build', 'out', 'target', 'bin', 'obj', '.idea', '.vscode'
]

IGNORED_EXTENSIONS = [
    # Binaries and lockfiles
    '.exe', '.dll', '.so', '.dylib', '.bin', '.pdf', '.png', '.jpg', '.jpeg', '.gif',
    '.mp3', '.mp4', '.avi', '.mov', '.zip', '.tar', '.gz', '.7z', '.rar',
    'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'poetry.lock', 'Gemfile.lock'
]

def load_gitignore(repo_path: str):
    gitignore_path = os.path.join(repo_path, '.gitignore')
    if os.path.exists(gitignore_path):
        with open(gitignore_path, 'r') as f:
            spec = pathspec.PathSpec.from_lines(pathspec.patterns.GitWildMatchPattern, f)
            return spec
    return None

def is_ignored(file_path: str, repo_path: str, spec=None) -> bool:
    rel_path = os.path.relpath(file_path, repo_path)
    
    # Check parts for ignored directories
    parts = rel_path.split(os.sep)
    for part in parts:
        if part in IGNORED_DIRS:
            return True
            
    # Check extensions and exact filenames
    filename = os.path.basename(file_path)
    if any(filename.endswith(ext) or filename == ext for ext in IGNORED_EXTENSIONS):
        return True
        
    # Check gitignore
    if spec and spec.match_file(rel_path):
        return True
        
    return False

def get_all_valid_files(repo_path: str):
    spec = load_gitignore(repo_path)
    valid_files = []
    
    for root, dirs, files in os.walk(repo_path):
        # Modify dirs in place to skip searching ignored directories entirely
        dirs[:] = [d for d in dirs if not is_ignored(os.path.join(root, d), repo_path, spec)]
        
        for file in files:
            full_path = os.path.join(root, file)
            if not is_ignored(full_path, repo_path, spec):
                valid_files.append(full_path)
                
    return valid_files
