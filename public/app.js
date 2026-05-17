// ==========================================================================
// ⚡ Git-Dojo: Real-time UI Binding & SVG Graph Renderer
// ==========================================================================

let currentMissionId = '';
let gitState = { initialized: false };
let missions = [];

// DOM Elements
const missionSelector = document.getElementById('mission-selector');
const missionContent = document.getElementById('mission-content');
const btnReset = document.getElementById('btn-reset');
const btnSetupConflict = document.getElementById('btn-setup-conflict');
const branchBadge = document.getElementById('branch-badge');
const currentBranchName = document.getElementById('current-branch-name');
const unstagedCount = document.getElementById('unstaged-count');
const unstagedList = document.getElementById('unstaged-list');
const stagedCount = document.getElementById('staged-count');
const stagedList = document.getElementById('staged-list');
const svgGraph = document.getElementById('git-graph-svg');
const graphWrapper = document.getElementById('graph-wrapper');
const graphEmpty = document.getElementById('graph-empty');

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  await loadMissions();
  startPolling();
  
  // Event Listeners
  missionSelector.addEventListener('change', (e) => {
    selectMission(e.target.value);
  });

  btnReset.addEventListener('click', handleReset);
  btnSetupConflict.addEventListener('click', handleSetupConflict);
  
  const btnNext = document.getElementById('btn-next-mission');
  if (btnNext) {
    btnNext.addEventListener('click', handleNextMission);
  }
});

// 1. Load Missions list
async function loadMissions() {
  try {
    const res = await fetch('/api/missions');
    missions = await res.json();
    
    // Clear selector
    missionSelector.innerHTML = '<option value="" disabled selected>미션을 선택하세요...</option>';
    
    missions.forEach(m => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = m.title;
      missionSelector.appendChild(opt);
    });

    // Auto-select first mission
    if (missions.length > 0) {
      missionSelector.value = missions[0].id;
      selectMission(missions[0].id);
    }
  } catch (err) {
    console.error('Failed to load missions:', err);
  }
}

// 2. Select and Render Mission content
function selectMission(id) {
  currentMissionId = id;
  const mission = missions.find(m => m.id === id);
  if (!mission) return;

  // Render markdown
  missionContent.innerHTML = marked.parse(mission.content);

  // Show/Hide conflict button based on mission
  if (id.includes('04') || mission.content.includes('setup-conflict')) {
    btnSetupConflict.style.display = 'inline-flex';
  } else {
    btnSetupConflict.style.display = 'none';
  }
  
  updateChecklist();
}

// 3. Start Polling Git State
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
    renderGitGraph();
    updateChecklist();
  } catch (err) {
    console.error('Failed to fetch Git state:', err);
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
    unstagedList.innerHTML = '<div class="file-empty">놀이터를 리셋(초기화) 해주세요</div>';
    stagedList.innerHTML = '<div class="file-empty">놀이터를 리셋(초기화) 해주세요</div>';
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
    unstagedList.innerHTML = '<div class="file-empty">변경 사항 없음 (Clean)</div>';
  } else {
    unstagedList.innerHTML = unstaged.map(f => renderFileCard(f)).join('');
  }

  // Render Staged Files
  if (staged.length === 0) {
    stagedList.innerHTML = '<div class="file-empty">스테이징된 파일 없음</div>';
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

// 7. Dynamic Checklist checking
function updateChecklist() {
  if (!gitState.initialized) return;

  const listItems = missionContent.querySelectorAll('li');
  if (listItems.length === 0) return;

  const commits = gitState.commits || [];
  const files = gitState.files || [];

  listItems.forEach(li => {
    const text = li.innerText || li.textContent;
    let isSuccess = false;

    // Check conditions based on mission ID
    if (currentMissionId.includes('01')) {
      // Mission 1 Success Conditions:
      // - git status가 clean 상태
      // - Initial commit 이외의 새로운 커밋 생성됨
      if (text.includes('status가 clean')) {
        isSuccess = files.length === 0;
      } else if (text.includes('Add student name') || text.includes('커밋이 가장 위에')) {
        isSuccess = commits.length > 1 && commits[0].message.includes('Add');
      }
    } else if (currentMissionId.includes('02')) {
      // Mission 2 Success Conditions:
      // - Secret.txt 제거됨
      // - Reservation.java 복구됨
      // - status가 clean
      if (text.includes('Secret.txt 파일이 완전히 제거')) {
        isSuccess = !files.some(f => f.file.includes('Secret.txt'));
      } else if (text.includes('Reservation.java') && text.includes('사라져')) {
        // Since we check via Git status, if Reservation.java is not in files (not modified), it is clean!
        isSuccess = !files.some(f => f.file.includes('Reservation.java'));
      } else if (text.includes('status가 clean')) {
        isSuccess = files.length === 0;
      }
    } else if (currentMissionId.includes('03')) {
      // Mission 3 Success Conditions:
      // - cancel 메서드가 파일에 존재함 (This is done in background, let's assume if merged, branch deleted)
      // - 오직 main 브랜치만 남아있음
      // - status가 clean
      if (text.includes('cancel 메서드')) {
        // Simple check: if branch feature/cancel was successfully merged, commit messages have it
        isSuccess = commits.some(c => c.message.toLowerCase().includes('cancel'));
      } else if (text.includes('오직 main 브랜치만')) {
        isSuccess = gitState.branches && gitState.branches.length === 1 && gitState.branches[0] === 'main';
      } else if (text.includes('status가 clean')) {
        isSuccess = files.length === 0;
      }
    } else if (currentMissionId.includes('04')) {
      // Mission 4 Success Conditions:
      if (text.includes('status가 clean') || text.includes('clean 상태')) {
        isSuccess = files.length === 0 && !gitState.isConflicted;
      } else if (text.includes('충돌 표시가 파일에') || text.includes('마커가 완전히 사라져')) {
        isSuccess = !gitState.isConflicted && !files.some(f => f.state === 'conflict');
      } else if (text.includes('병합 커밋') || text.includes('머지 노드가')) {
        isSuccess = commits.some(c => c.parents && c.parents.length > 1);
      }
    } else if (currentMissionId.includes('05')) {
      // Mission 5: History navigation (Exploratory - auto pass when initialized)
      isSuccess = true;
    } else if (currentMissionId.includes('06')) {
      // Mission 6: SUSPENDED suspend draft (stash & pop)
      if (text.includes('미완성 상태 확인') || text.includes('다시 튀어나오는')) {
        isSuccess = files.some(f => f.file.includes('Reservation.java'));
      } else if (text.includes('치우기')) {
        isSuccess = files.length === 0 || commits.some(c => c.message.includes('pop')); // pop is also success
      } else if (text.includes('목록 조회')) {
        isSuccess = true; // Auto-pass for listing instruction
      }
    } else if (currentMissionId.includes('07')) {
      // Mission 7: Reset & Revert
      if (text.includes('그래프 확인') || text.includes('wrong feature commit')) {
        isSuccess = commits.some(c => c.message.includes('wrong') || c.message.includes('Retry'));
      } else if (text.includes('커밋만 취소')) {
        isSuccess = files.some(f => f.file.includes('Reservation.java') && f.stage === 'staged');
      } else if (text.includes('커밋 묶기')) {
        isSuccess = commits.some(c => c.message.includes('Retry wrong'));
      } else if (text.includes('밀어버리며')) {
        isSuccess = files.length === 0 && !commits.some(c => c.message.includes('wrong'));
      }
    } else if (currentMissionId.includes('08')) {
      // Mission 8: Remote Synced Connection
      if (text.includes('원격 정찰하기')) {
        isSuccess = true; // Auto-pass for fetch
      } else if (text.includes('병합하기')) {
        isSuccess = gitState.aheadBehind && gitState.aheadBehind.behind === 0;
      } else if (text.includes('새 작업') || text.includes('커밋 만들기')) {
        isSuccess = gitState.aheadBehind && gitState.aheadBehind.ahead > 0;
      } else if (text.includes('쏘아 올리기')) {
        isSuccess = gitState.aheadBehind && gitState.aheadBehind.ahead === 0 && gitState.aheadBehind.behind === 0 && commits.some(c => c.message.includes('contribution'));
      }
    }

    if (isSuccess) {
      li.style.textDecoration = 'line-through';
      li.style.color = 'var(--color-staged)';
      // Add check icon
      if (!li.querySelector('.check-success')) {
        const span = document.createElement('span');
        span.className = 'check-success';
        span.innerHTML = '  ✅';
        li.appendChild(span);
      }
    } else {
      li.style.textDecoration = 'none';
      li.style.color = 'var(--text-muted)';
      const span = li.querySelector('.check-success');
      if (span) span.remove();
    }
  });

  // Show / Hide next mission button based on completeness
  const btnNext = document.getElementById('btn-next-mission');
  if (btnNext) {
    const checks = Array.from(listItems).filter(li => {
      const text = li.innerText || li.textContent;
      return text.includes('status') || text.includes('commit') || text.includes('Secret') || text.includes('Reservation') || text.includes('cancel') || text.includes('오직 main') || text.includes('충돌') || text.includes('병합') || text.includes('머지');
    });
    
    const allResolved = checks.length > 0 && checks.every(li => li.querySelector('.check-success'));
    if (allResolved) {
      btnNext.style.display = 'inline-flex';
    } else {
      btnNext.style.display = 'none';
    }
  }
}

// 8. Handle Actions (Post requests)
async function handleReset() {
  setLoadingState(true);
  try {
    const res = await fetch('/api/action/reset', { method: 'POST' });
    const data = await res.json();
    console.log('Reset complete:', data);
    await fetchGitState();
  } catch (err) {
    alert('Failed to reset playground: ' + err.message);
  } finally {
    setLoadingState(false);
  }
}

async function handleSetupConflict() {
  setLoadingState(true);
  try {
    const res = await fetch('/api/action/setup-conflict', { method: 'POST' });
    const data = await res.json();
    console.log('Conflict setup complete:', data);
    await fetchGitState();
  } catch (err) {
    alert('Failed to setup conflict: ' + err.message);
  } finally {
    setLoadingState(false);
  }
}

function handleNextMission() {
  const currentIndex = missions.findIndex(m => m.id === currentMissionId);
  if (currentIndex !== -1 && currentIndex < missions.length - 1) {
    const nextMission = missions[currentIndex + 1];
    missionSelector.value = nextMission.id;
    selectMission(nextMission.id);
    
    // Auto-reset playground to start fresh on next mission
    handleReset();
  } else {
    alert('🏆 축하합니다! 모든 미션을 격파하셨습니다! 🏆\n당신은 이제 진정한 Git 마스터입니다! 🥋🚀');
  }
}

function setLoadingState(isLoading) {
  const btnNext = document.getElementById('btn-next-mission');
  if (isLoading) {
    btnReset.disabled = true;
    btnReset.textContent = '⏳ Processing...';
    btnSetupConflict.disabled = true;
    btnSetupConflict.textContent = '⏳ Setting up...';
    if (btnNext) btnNext.disabled = true;
  } else {
    btnReset.disabled = false;
    btnReset.innerHTML = '<span class="btn-icon">🧹</span> 놀이터 리셋 (Reset)';
    btnSetupConflict.disabled = false;
    btnSetupConflict.innerHTML = '<span class="btn-icon">🔥</span> 충돌 셋업 (Conflict)';
    if (btnNext) {
      btnNext.disabled = false;
      btnNext.innerHTML = '<span class="btn-icon">➡️</span> 다음 미션 (Next)';
    }
  }
}
