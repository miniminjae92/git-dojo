const express = require('express');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

const ROOT_DIR = __dirname;
const PLAYGROUND_DIR = path.join(ROOT_DIR, 'playground');
const MISSIONS_DIR = path.join(ROOT_DIR, 'missions');

app.use(express.json());
app.use(express.static(path.join(ROOT_DIR, 'public')));

// Helper: Execute a command inside the playground folder
function execPlayground(cmd) {
  return new Promise((resolve, reject) => {
    // If playground directory doesn't exist, create it or handle it
    if (!fs.existsSync(PLAYGROUND_DIR)) {
      return reject(new Error('Playground directory does not exist. Initialize it first.'));
    }

    exec(cmd, { cwd: PLAYGROUND_DIR }, (error, stdout, stderr) => {
      if (error && cmd.indexOf('git merge') === -1) {
        // We ignore error for merge because merge conflict triggers shell exit code 1 which is expected
        return reject(error);
      }
      resolve(stdout.trim());
    });
  });
}

function execPlaygroundRaw(cmd) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(PLAYGROUND_DIR)) {
      return reject(new Error('Playground directory does not exist. Initialize it first.'));
    }

    exec(cmd, { cwd: PLAYGROUND_DIR }, (error, stdout, stderr) => {
      if (error && cmd.indexOf('git merge') === -1) {
        return reject(error);
      }
      resolve(stdout);
    });
  });
}

// 1. GET /api/missions - Get all markdown missions
app.get('/api/missions', (req, res) => {
  try {
    if (!fs.existsSync(MISSIONS_DIR)) {
      return res.json([]);
    }

    const files = fs.readdirSync(MISSIONS_DIR)
      .filter(file => file.endsWith('.md'))
      .sort(); // Sort by name (01, 02, etc.)

    const missions = files.map(file => {
      const filePath = path.join(MISSIONS_DIR, file);
      const content = fs.readFileSync(filePath, 'utf8');
      
      // Parse Title (First H1 tag)
      const titleMatch = content.match(/^#\s+(.+)$/m);
      const title = titleMatch ? titleMatch[1] : file.replace('.md', '');

      return {
        id: file.replace('.md', ''),
        title,
        content
      };
    });

    res.json(missions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. GET /api/git-state - Read and parse Git state in playground
app.get('/api/git-state', async (req, res) => {
  try {
    if (!fs.existsSync(path.join(PLAYGROUND_DIR, '.git'))) {
      return res.json({ initialized: false });
    }

    // A. Read Git Status
    const statusOutput = await execPlaygroundRaw('git status --porcelain');
    const files = [];
    if (statusOutput) {
      statusOutput.split('\n').forEach(line => {
        if (line.length < 3) return;
        const X = line[0];
        const Y = line[1];
        const file = line.substring(3).trim();

        // Conflict state check
        if (X === 'U' || Y === 'U' || (X === 'A' && Y === 'A') || (X === 'D' && Y === 'D')) {
          files.push({ file, status: line.substring(0, 2), state: 'conflict', stage: 'unstaged' });
          return;
        }

        // 1. If there is a staged change (X is not space or ?)
        if (X !== ' ' && X !== '?') {
          files.push({ file, status: line.substring(0, 2), state: 'staged', stage: 'staged' });
        }

        // 2. If there is an unstaged change (Y is not space)
        if (Y !== ' ') {
          if (X === '?' && Y === '?') {
            files.push({ file, status: line.substring(0, 2), state: 'untracked', stage: 'unstaged' });
          } else {
            files.push({ file, status: line.substring(0, 2), state: 'modified', stage: 'unstaged' });
          }
        }
      });
    }

    // B. Read Active Branch
    const currentBranch = await execPlayground('git rev-parse --abbrev-ref HEAD');

    // B2. Read Ahead/Behind count against origin branch
    let aheadBehind = { ahead: 0, behind: 0 };
    try {
      const hasRemote = await execPlayground(`git rev-parse --verify origin/${currentBranch}`).catch(() => null);
      if (hasRemote) {
        const abOutput = await execPlayground(`git rev-list --left-right --count ${currentBranch}...origin/${currentBranch}`);
        if (abOutput) {
          const [ahead, behind] = abOutput.split('\t').map(Number);
          aheadBehind = { ahead, behind };
        }
      }
    } catch (e) {
      // Ignore
    }

    // C. Read All Branches
    const branchesOutput = await execPlayground('git branch --format="%(refname:short)"');
    const branches = branchesOutput ? branchesOutput.split('\n') : [];

    // D. Read Commit Log Graph
    // format: hash|parents|subject|refs|author
    const logOutput = await execPlayground('git log --all --pretty=format:"%H|%P|%s|%d|%an"');
    const commits = logOutput ? logOutput.split('\n').map(line => {
      const [hash, parentsRaw, subject, refsRaw, author] = line.split('|');
      const parents = parentsRaw ? parentsRaw.split(' ') : [];
      
      // Clean up decorations (e.g. " (HEAD -> main, feature/booking)" -> ["HEAD", "main", "feature/booking"])
      let refs = [];
      if (refsRaw) {
        refs = refsRaw
          .replace(/[()]/g, '')
          .split(',')
          .map(r => r.replace('->', '').trim())
          .filter(Boolean);
      }

      return {
        hash: hash.substring(0, 7),
        fullHash: hash,
        parents: parents.map(p => p.substring(0, 7)),
        message: subject,
        refs,
        author
      };
    }) : [];

    // E. Determine overall conflict state
    const isConflicted = files.some(f => f.state === 'conflict');

    res.json({
      initialized: true,
      currentBranch,
      branches,
      files,
      commits,
      isConflicted,
      aheadBehind
    });
  } catch (err) {
    res.json({ initialized: false, error: err.message });
  }
});

// 3. POST /api/action/reset - Reset playground
app.post('/api/action/reset', (req, res) => {
  const scriptPath = path.join(ROOT_DIR, 'scripts', 'reset-playground.sh');
  exec(`bash "${scriptPath}"`, (error, stdout, stderr) => {
    if (error) {
      return res.status(500).json({ error: error.message, details: stderr });
    }
    res.json({ success: true, output: stdout });
  });
});

// 4. POST /api/action/setup-conflict - Setup merge conflict
app.post('/api/action/setup-conflict', (req, res) => {
  const scriptPath = path.join(ROOT_DIR, 'scripts', 'setup-conflict.sh');
  exec(`bash "${scriptPath}"`, (error, stdout, stderr) => {
    // Note: git merge conflict causes shell exit code 1, which is expected by our setup-conflict script
    // So we don't necessarily treat it as a hard error unless stdout is completely empty
    res.json({ success: true, output: stdout || stderr });
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Git-Dojo running at http://localhost:${PORT}`);
});
