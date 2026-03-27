import { FileNode, Message } from './types';

export const mockFileTree: FileNode[] = [
  {
    name: 'src',
    path: 'src',
    type: 'directory',
    children: [
      {
        name: 'auth',
        path: 'src/auth',
        type: 'directory',
        children: [
          { name: 'index.js', path: 'src/auth/index.js', type: 'file', language: 'javascript' },
          { name: 'jwt.js', path: 'src/auth/jwt.js', type: 'file', language: 'javascript' },
        ],
      },
      {
        name: 'db',
        path: 'src/db',
        type: 'directory',
        children: [
          { name: 'conn.js', path: 'src/db/conn.js', type: 'file', language: 'javascript' },
        ],
      },
    ],
  },
  { name: 'package.json', path: 'package.json', type: 'file', language: 'json' },
  { name: 'README.md', path: 'README.md', type: 'file', language: 'markdown' }
];

export const mockMessages: Message[] = [
  {
    id: '1',
    role: 'assistant',
    content: "🤖 Hello! I've analyzed your codebase. Ask anything...",
    timestamp: new Date(),
  },
  {
    id: '2',
    role: 'user',
    content: "Where is the database connection?",
    timestamp: new Date(),
  },
  {
    id: '3',
    role: 'assistant',
    content: "The database connection is defined in `src/db/conn.js`. It exports a connection pool using `pg`.\n\n```javascript\nconst { Pool } = require('pg');\nconst pool = new Pool();\nexport default pool;\n```",
    timestamp: new Date(),
    sources: [
      {
        file_path: 'src/db/conn.js',
        file_name: 'conn.js',
        chunk: "const { Pool } = require('pg');\nconst pool = new Pool();\nexport default pool;",
        relevance_score: 0.94,
        start_line: 1,
        end_line: 10
      }
    ]
  }
];

// Content mocks mapping path to code
export const mockFileContents: Record<string, string> = {
  'src/auth/index.js': `import { verify } from './jwt';\n\nexport const authenticate = (req, res, next) => {\n  const token = req.headers.authorization;\n  if (verify(token)) next();\n  else res.status(401).send('Unauthorized');\n};`,
  'src/auth/jwt.js': `const jwt = require('jsonwebtoken');\nexport const verify = (token) => jwt.verify(token, process.env.SECRET);`,
  'src/db/conn.js': `const { Pool } = require('pg');\nconst pool = new Pool();\nexport default pool;`,
  'package.json': `{\n  "name": "mock-repo",\n  "version": "1.0.0"\n}`,
  'README.md': `# Mock Repo\n\nThis is a sample readme.`
};
