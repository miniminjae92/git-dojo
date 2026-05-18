// ==========================================================================
// ⚡ Git-Dojo: Real-time UI Binding & SVG Graph Renderer
// ==========================================================================

let gitState = { initialized: false };
let previousGitState = null;

// DOM Elements
const repoPath = document.getElementById('repo-path');
const branchBadge = document.getElementById('branch-badge');
const currentBranchName = document.getElementById('current-branch-name');
const unstagedCount = document.getElementById('unstaged-count');
const unstagedList = document.getElementById('unstaged-list');
const stagedCount = document.getElementById('staged-count');
const stagedList = document.getElementById('staged-list');
const svgGraph = document.getElementById('git-graph-svg');
const graphWrapper = document.getElementById('graph-wrapper');
const graphEmpty = document.getElementById('graph-empty');
const flowWorkingCount = document.getElementById('flow-working-count');
const flowStagedCount = document.getElementById('flow-staged-count');
const flowCommitCount = document.getElementById('flow-commit-count');
const flowSyncState = document.getElementById('flow-sync-state');
const flowSyncDetail = document.getElementById('flow-sync-detail');
const lastEventChip = document.getElementById('last-event-chip');


// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  await loadRepoInfo();
  startPolling();
});

async function loadRepoInfo() {
  try {
    const res = await fetch('/api/repo');
    const repo = await res.json();
    repoPath.textContent = repo.path;
  } catch (err) {
    repoPath.textContent = 'unknown repo';
  }
}

// Start Polling Git State
function startPolling() {
  // Fetch immediately
  fetchGitState();

  // Poll every 1.5 seconds
  setInterval(fetchGitState, 1500);
}

async function fetchGitState() {
  try {
    const res = await fetch('/api/git-state');
    gitState = await res.json();

    updateHeaderStatus();
    updateSyncVisualizer();
    updateStagingBoard();
    updateFlowMap();
    updateActivity(previousGitState, gitState);
    renderGitGraph();
    previousGitState = JSON.parse(JSON.stringify(gitState));
  } catch (err) {
    console.error('Failed to fetch Git state:', err);
  }
}


function updateFlowMap() {
  if (!gitState.initialized) {
    flowWorkingCount.textContent = '0';
    flowStagedCount.textContent = '0';
    flowCommitCount.textContent = '0';
    flowSyncState.textContent = 'WAIT';
    flowSyncDetail.textContent = 'not initialized';
    return;
  }

  const files = gitState.files || [];
  const unstaged = files.filter(f => f.stage === 'unstaged').length;
  const staged = files.filter(f => f.stage === 'staged').length;
  const commits = (gitState.commits || []).length;
  const ab = gitState.aheadBehind || { ahead: 0, behind: 0 };

  flowWorkingCount.textContent = unstaged;
  flowStagedCount.textContent = staged;
  flowCommitCount.textContent = commits;
  flowSyncDetail.textContent = `origin/${gitState.currentBranch || 'main'}`;

  if (ab.ahead > 0 && ab.behind > 0) {
    flowSyncState.textContent = 'DIVERGED';
  } else if (ab.ahead > 0) {
    flowSyncState.textContent = `AHEAD +${ab.ahead}`;
  } else if (ab.behind > 0) {
    flowSyncState.textContent = `BEHIND -${ab.behind}`;
  } else {
    flowSyncState.textContent = 'SYNCED';
  }

  document.getElementById('zone-working').classList.toggle('active', unstaged > 0);
  document.getElementById('zone-staging').classList.toggle('active', staged > 0);
  document.getElementById('zone-local').classList.toggle('active', commits > 0);
  document.getElementById('zone-remote').classList.toggle('active', ab.ahead > 0 || ab.behind > 0);
}

function updateActivity(previous, current) {
  if (!current.initialized) {
    lastEventChip.textContent = 'no repo';
    return;
  }

  if (!previous || !previous.initialized) {
    lastEventChip.textContent = 'watching';
    return;
  }

  const prevFiles = previous.files || [];
  const currFiles = current.files || [];
  const prevStaged = prevFiles.filter(f => f.stage === 'staged').length;
  const currStaged = currFiles.filter(f => f.stage === 'staged').length;
  const prevUnstaged = prevFiles.filter(f => f.stage === 'unstaged').length;
  const currUnstaged = currFiles.filter(f => f.stage === 'unstaged').length;
  const prevCommits = (previous.commits || []).length;
  const currCommits = (current.commits || []).length;
  const prevAb = previous.aheadBehind || { ahead: 0, behind: 0 };
  const currAb = current.aheadBehind || { ahead: 0, behind: 0 };

  let event = null;
  if (current.currentBranch !== previous.currentBranch) event = 'switch';
  else if (currCommits > prevCommits) event = 'commit';
  else if (currStaged > prevStaged) event = 'add';
  else if (currStaged < prevStaged && currUnstaged >= prevUnstaged) event = 'unstage';
  else if (currAb.ahead < prevAb.ahead) event = 'push';
  else if (currAb.behind < prevAb.behind) event = 'pull';
  else if (currUnstaged > prevUnstaged) event = 'edit';
  else if (currUnstaged < prevUnstaged) event = 'clean';

  if (event) {
    lastEventChip.textContent = event;
    document.body.classList.add('event-flash');
    setTimeout(() => document.body.classList.remove('event-flash'), 650);
  }
}

// 4. Update Header indicators
function updateHeaderStatus() {
  if (gitState.initialized) {
    branchBadge.style.display = 'flex';
    currentBranchName.textContent = gitState.currentBranch;

    // Change branch color if conflicted
    if (gitState.isConflicted) {
      branchBadge.style.borderColor = 'var(--color-conflict)';
      branchBadge.style.color = 'var(--color-conflict)';
      branchBadge.style.boxShadow = '0 0 12px var(--glow-conflict)';
    } else {
      branchBadge.style.borderColor = 'rgba(0, 240, 255, 0.3)';
      branchBadge.style.color = 'var(--secondary)';
      branchBadge.style.boxShadow = '0 0 10px rgba(0, 240, 255, 0.1)';
    }
  } else {
    branchBadge.style.display = 'none';
  }
}

// 4b. Update Local vs Remote Sync Visualizer
function updateSyncVisualizer() {
  const syncLocalBranch = document.getElementById('sync-local-branch');
  const syncRemoteBranch = document.getElementById('sync-remote-branch');
  const arrowPush = document.getElementById('sync-arrow-push');
  const arrowPull = document.getElementById('sync-arrow-pull');
  const statusMsg = document.getElementById('sync-status-msg');

  if (!syncLocalBranch || !syncRemoteBranch || !arrowPush || !arrowPull || !statusMsg) return;

  if (!gitState.initialized) {
    syncLocalBranch.textContent = 'main';
    syncRemoteBranch.textContent = 'origin/main';
    arrowPush.classList.remove('active');
    arrowPull.classList.remove('active');
    statusMsg.className = 'sync-status-msg';
    statusMsg.textContent = '놀이터가 초기화되지 않았습니다.';
    return;
  }

  const current = gitState.currentBranch || 'main';
  syncLocalBranch.textContent = current;
  syncRemoteBranch.textContent = `origin/${current}`;

  const ab = gitState.aheadBehind || { ahead: 0, behind: 0 };

  // Clear classes
  statusMsg.className = 'sync-status-msg';

  if (ab.ahead === 0 && ab.behind === 0) {
    arrowPush.classList.remove('active');
    arrowPull.classList.remove('active');
    statusMsg.classList.add('status-synced');
    statusMsg.innerHTML = `로컬 저장소가 원격(origin/${current})과 완벽하게 동기화되어 있습니다. 💚`;
  } else if (ab.ahead > 0) {
    arrowPush.classList.add('active');
    arrowPull.classList.remove('active');
    statusMsg.classList.add('status-ahead');
    statusMsg.innerHTML = `로컬이 원격보다 <b>${ab.ahead}개</b> 커밋 앞서 있습니다. <code>git push origin ${current}</code>를 실행하세요! 🚀`;
  } else if (ab.behind > 0) {
    arrowPull.classList.add('active');
    arrowPush.classList.remove('active');
    statusMsg.classList.add('status-behind');
    statusMsg.innerHTML = `원격(origin)에 <b>${ab.behind}개</b>의 새로운 변경사항이 있습니다. <code>git pull</code>을 실행하세요! 📥`;
  }
}

// 5. Update Staging Board Columns
function updateStagingBoard() {
  if (!gitState.initialized) {
    unstagedList.innerHTML = '';
    stagedList.innerHTML = '';
    unstagedCount.textContent = '0';
    stagedCount.textContent = '0';
    return;
  }

  const files = gitState.files || [];

  // Separate staged and unstaged files
  const staged = files.filter(f => f.stage === 'staged');
  const unstaged = files.filter(f => f.stage === 'unstaged');

  unstagedCount.textContent = unstaged.length;
  stagedCount.textContent = staged.length;

  // Render Unstaged Files
  if (unstaged.length === 0) {
    unstagedList.innerHTML = '';
  } else {
    unstagedList.innerHTML = unstaged.map(f => renderFileCard(f)).join('');
  }

  // Render Staged Files
  if (staged.length === 0) {
    stagedList.innerHTML = '';
  } else {
    stagedList.innerHTML = staged.map(f => renderFileCard(f)).join('');
  }
}

function renderFileCard(file) {
  let icon = '📝';
  let stateText = file.state;

  if (file.state === 'untracked') {
    icon = '❓';
    stateText = 'untracked';
  } else if (file.state === 'modified') {
    icon = '📝';
    stateText = 'modified';
  } else if (file.state === 'staged') {
    icon = '💚';
    stateText = 'staged';
  } else if (file.state === 'conflict') {
    icon = '💥';
    stateText = 'conflict';
  }

  return `
    <div class="file-card state-${file.state}">
      <div class="file-info">
        <span class="file-icon">${icon}</span>
        <span class="file-name">${file.file}</span>
      </div>
      <span class="file-status-tag">${stateText}</span>
    </div>
  `;
}

// 6. Render SVG Git Commit Graph
function renderGitGraph() {
  if (!gitState.initialized || !gitState.commits || gitState.commits.length === 0) {
    svgGraph.innerHTML = '';
    graphEmpty.style.display = 'flex';
    return;
  }

  graphEmpty.style.display = 'none';

  // SVG parameters
  const rowHeight = 70;
  const colWidth = 55;
  const paddingX = 40;
  const paddingY = 40;

  // Clean SVG
  svgGraph.innerHTML = '';

  // Process commits from oldest to newest (git log is newest to oldest)
  const commits = [...gitState.commits].reverse();
  const commitMap = {};

  // Assign columns dynamically to branches
  const branchCols = {};
  let maxCol = 0;

  // Let's allocate stable columns for main branches
  branchCols['main'] = 0;
  branchCols['master'] = 0;

  // Layout assignment pass
  commits.forEach((c, idx) => {
    // 1. Find branch column
    let col = 0;

    // Check if any ref gives us a branch name
    const branchRef = c.refs.find(r => !r.includes('HEAD') && !r.includes('tag:'));
    if (branchRef) {
      if (branchCols[branchRef] === undefined) {
        maxCol++;
        branchCols[branchRef] = maxCol;
      }
      col = branchCols[branchRef];
    } else {
      // Inherit column from parents if possible
      if (c.parents && c.parents.length > 0) {
        const firstParent = commits.find(p => p.hash === c.parents[0]);
        if (firstParent && commitMap[firstParent.fullHash]) {
          col = commitMap[firstParent.fullHash].col;
        }
      }
    }

    commitMap[c.fullHash] = {
      x: paddingX + col * colWidth,
      y: paddingY + idx * rowHeight,
      col,
      commit: c
    };
  });

  // Dynamically adjust SVG viewport height
  const svgHeight = Math.max(graphWrapper.clientHeight, paddingY * 2 + commits.length * rowHeight);
  svgGraph.setAttribute('height', svgHeight);
  svgGraph.setAttribute('width', '100%');

  // Colors mapping for columns
  const colColors = [
    '#8a2be2', // Column 0 (main) -> Neon Purple
    '#00f0ff', // Column 1 -> Neon Cyan
    '#ffb703', // Column 2 -> Neon Yellow
    '#ff4a5a', // Column 3 -> Neon Red
    '#06d6a0'  // Column 4 -> Neon Emerald
  ];

  // Draw Edges (Connecting Lines)
  commits.forEach(c => {
    const childLayout = commitMap[c.fullHash];
    if (!childLayout) return;

    c.parents.forEach(pHash => {
      // Find parent layout
      const parentCommit = commits.find(x => x.hash === pHash || x.fullHash === pHash);
      if (!parentCommit) return;
      const parentLayout = commitMap[parentCommit.fullHash];
      if (!parentLayout) return;

      // Draw gorgeous rounded S-curve (Bezier Path)
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const startX = parentLayout.x;
      const startY = parentLayout.y;
      const endX = childLayout.x;
      const endY = childLayout.y;

      const midY = (startY + endY) / 2;
      const d = `M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}`;

      path.setAttribute('d', d);
      path.setAttribute('class', 'graph-line');
      path.setAttribute('stroke', colColors[parentLayout.col % colColors.length]);
      path.setAttribute('fill', 'none');

      svgGraph.appendChild(path);
    });
  });

  // Draw Nodes and Labels
  commits.forEach((c, idx) => {
    const layout = commitMap[c.fullHash];
    if (!layout) return;

    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'graph-node');

    // Circle Node
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', layout.x);
    circle.setAttribute('cy', layout.y);
    circle.setAttribute('r', '7');
    circle.setAttribute('fill', '#0b0c10');
    circle.setAttribute('stroke', colColors[layout.col % colColors.length]);

    // Highlight HEAD commit
    const isHead = c.refs.some(r => r.includes('HEAD') || r === gitState.currentBranch);
    if (isHead) {
      circle.setAttribute('r', '9');
      circle.setAttribute('stroke-width', '4');
      circle.setAttribute('filter', `drop-shadow(0 0 5px ${colColors[layout.col % colColors.length]})`);
    }

    g.appendChild(circle);

    // Commit Message (Subject)
    const textMsg = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    textMsg.setAttribute('x', layout.x + 85);
    textMsg.setAttribute('y', layout.y + 4);
    textMsg.setAttribute('class', 'graph-label');
    textMsg.setAttribute('fill', '#ffffff');
    textMsg.textContent = c.message;
    g.appendChild(textMsg);

    // Short Hash Label
    const textHash = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    textHash.setAttribute('x', layout.x + 25);
    textHash.setAttribute('y', layout.y + 4);
    textHash.setAttribute('class', 'graph-hash');
    textHash.textContent = c.hash;
    g.appendChild(textHash);

    // Branch Ref Badges
    if (c.refs.length > 0) {
      let offset = layout.x + 95 + (c.message.length * 6.5);
      c.refs.forEach(refName => {
        const cleanRef = refName.replace('tag:', '').trim();
        const isCurrentBranch = cleanRef === gitState.currentBranch;

        // Draw pill badge
        const badgeG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        badgeG.setAttribute('transform', `translate(${offset}, ${layout.y - 8})`);

        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('height', '16');
        rect.setAttribute('rx', '8');
        rect.setAttribute('fill', isCurrentBranch ? 'rgba(0, 240, 255, 0.15)' : 'rgba(255, 255, 255, 0.05)');
        rect.setAttribute('stroke', isCurrentBranch ? 'var(--secondary)' : 'var(--border-color)');
        rect.setAttribute('stroke-width', '1');

        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', '8');
        text.setAttribute('y', '11');
        text.setAttribute('class', 'graph-ref');
        text.setAttribute('fill', isCurrentBranch ? 'var(--secondary)' : 'var(--text-muted)');
        text.textContent = cleanRef;

        badgeG.appendChild(rect);
        badgeG.appendChild(text);
        g.appendChild(badgeG);

        // Approximate spacing based on string length (fallback since SVG bbox is hard to calculate offscreen)
        const approxWidth = cleanRef.length * 6 + 18;
        rect.setAttribute('width', approxWidth);
        offset += approxWidth + 8;
      });
    }

    svgGraph.appendChild(g);
  });
}
