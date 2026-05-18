const express = require('express');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

const ROOT_DIR = __dirname;
const TARGET_REPO_DIR = path.resolve(process.argv[2] || process.env.GIT_DOJO_REPO || process.cwd());

app.use(express.json());
app.use(express.static(path.join(ROOT_DIR, 'public')));

// Helper: Execute a command inside the selected repository
function execRepo(cmd) {
  return new Promise((resolve, reject) => {
    // If playground directory doesn't exist, create it or handle it
    if (!fs.existsSync(TARGET_REPO_DIR)) {
      return reject(new Error('Target repository directory does not exist.'));
    }

    exec(cmd, { cwd: TARGET_REPO_DIR }, (error, stdout, stderr) => {
      if (error && cmd.indexOf('git merge') === -1) {
        // We ignore error for merge because merge conflict triggers shell exit code 1 which is expected
        return reject(error);
      }
      resolve(stdout.trim());
    });
  });
}

function execRepoRaw(cmd) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(TARGET_REPO_DIR)) {
      return reject(new Error('Target repository directory does not exist.'));
    }

    exec(cmd, { cwd: TARGET_REPO_DIR }, (error, stdout, stderr) => {
      if (error && cmd.indexOf('git merge') === -1) {
        return reject(error);
      }
      resolve(stdout);
    });
  });
}

// 2. GET /api/git-state - Read and parse Git state in the selected repository
app.get('/api/repo', (req, res) => {
  res.json({
    path: TARGET_REPO_DIR,
    exists: fs.existsSync(TARGET_REPO_DIR),
    isGitRepo: fs.existsSync(path.join(TARGET_REPO_DIR, '.git'))
  });
});

app.get('/api/git-state', async (req, res) => {
  try {
    if (!fs.existsSync(path.join(TARGET_REPO_DIR, '.git'))) {
      return res.json({ initialized: false });
    }

    // A. Read Git Status
    const statusOutput = await execRepoRaw('git status --porcelain');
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

    // B. Read active branch. `symbolic-ref` also works before the first commit.
    const currentBranch = await execRepo('git symbolic-ref --quiet --short HEAD')
      .catch(() => execRepo('git rev-parse --abbrev-ref HEAD').catch(() => 'HEAD'));

    const hasCommits = await execRepo('git rev-parse --verify HEAD')
      .then(() => true)
      .catch(() => false);

    // B2. Read Ahead/Behind count against origin branch
    let aheadBehind = { ahead: 0, behind: 0 };
    try {
      const hasRemote = await execRepo(`git rev-parse --verify origin/${currentBranch}`).catch(() => null);
      if (hasRemote) {
        const abOutput = await execRepo(`git rev-list --left-right --count ${currentBranch}...origin/${currentBranch}`);
        if (abOutput) {
          const [ahead, behind] = abOutput.split('\t').map(Number);
          aheadBehind = { ahead, behind };
        }
      }
    } catch (e) {
      // Ignore
    }

    // C. Read All Branches
    const branchesOutput = await execRepo('git branch --format="%(refname:short)"');
    const branches = branchesOutput ? branchesOutput.split('\n') : [currentBranch];

    // D. Read Commit Log Graph
    // format: hash|parents|subject|refs|author
    const logOutput = hasCommits
      ? await execRepo('git log --all --pretty=format:"%H|%P|%s|%d|%an"')
      : '';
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

app.listen(PORT, () => {
  console.log(`🚀 Git-Dojo running at http://localhost:${PORT}`);
  console.log(`👀 Watching repository: ${TARGET_REPO_DIR}`);
});
