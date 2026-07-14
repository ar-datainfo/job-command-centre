// ============================================================
// RENDER — all DOM updates
// ============================================================

function renderAll() {
  renderApiKeyBanner();
  renderStats();
  renderKanban();
  renderOutreachJobSelect();
}

// ============================================================
// API KEY BANNER
// ============================================================

function renderApiKeyBanner() {
  const key = getApiKey();
  const banner = document.getElementById('api-key-banner');
  const status = document.getElementById('api-key-status');
  const input = document.getElementById('api-key-input');
  const clearBtn = document.getElementById('btn-clear-key');

  if (key) {
    banner.classList.add('key-set');
    status.textContent = '✅ API key saved — job scoring and outreach generation enabled';
    status.className = 'api-key-status set';
    input.value = '••••••••••••••••••••••••';
    input.disabled = true;
    clearBtn.style.display = 'inline-flex';
  } else {
    banner.classList.remove('key-set');
    status.textContent = '⚠️ No API key — scoring will use fallback, outreach templates will be generic';
    status.className = 'api-key-status unset';
    input.disabled = false;
    input.value = '';
    clearBtn.style.display = 'none';
  }
}

// ============================================================
// HEADER STATS
// ============================================================

function renderStats() {
  const stats = getStats();
  document.getElementById('stat-saved').textContent = stats.saved;
  document.getElementById('stat-applied').textContent = stats.applied;
  document.getElementById('stat-interview').textContent = stats.interview;
  document.getElementById('stat-offer').textContent = stats.offer;
}

// ============================================================
// KANBAN BOARD
// ============================================================

function renderKanban(searchText = '', stageFilter = 'all') {
  const board = document.getElementById('kanban-board');
  const jobs = getFilteredJobs(searchText, stageFilter);

  board.innerHTML = STAGES.map(stage => {
    const stageJobs = jobs.filter(j => j.stage === stage.id);
    return `
      <div class="kanban-col">
        <div class="kanban-col-header">
          <div class="kanban-col-title" style="color:${stage.color}">${stage.emoji} ${stage.label}</div>
          <div class="kanban-count">${stageJobs.length}</div>
        </div>
        <div class="kanban-cards">
          ${stageJobs.length === 0
            ? `<div class="empty-state" style="padding:16px 10px;"><div style="font-size:11px;">No jobs here</div></div>`
            : stageJobs.map(job => renderJobCard(job, stage)).join('')
          }
        </div>
      </div>
    `;
  }).join('');
}

function renderJobCard(job, stage) {
  const nextStage = getNextStage(job.stage);
  const nextStageLabel = nextStage ? STAGES.find(s => s.id === nextStage)?.label : null;
  const scoreClass = getScoreTagClass(job.score);
  const scoreLabel = getScoreLabel(job.score);
  const daysAgo = job.datePosted
    ? Math.floor((new Date() - new Date(job.datePosted)) / (1000 * 60 * 60 * 24))
    : null;

  return `
    <div class="job-card" data-id="${job.id}">
      <div class="job-card-title">${job.title}</div>
      <div class="job-card-company">${job.company}</div>
      <div class="job-card-meta">
        <span class="job-tag tag-platform">${job.platform}</span>
        ${job.score ? `<span class="job-tag ${scoreClass}">${scoreLabel}</span>` : '<span class="job-tag" style="background:rgba(107,107,138,0.15);color:var(--muted);">Unscored</span>'}
        ${daysAgo !== null ? `<span class="job-tag" style="background:rgba(107,107,138,0.1);color:${daysAgo > 21 ? 'var(--accent2)' : 'var(--muted)'};">${daysAgo}d old</span>` : ''}
      </div>
      ${job.salary ? `<div style="font-size:11px;color:var(--success);margin-bottom:6px;">💰 ${job.salary}</div>` : ''}
      ${job.notes ? `<div style="font-size:11px;color:var(--muted);margin-bottom:8px;">${job.notes}</div>` : ''}
      <div class="job-card-actions">
        ${nextStageLabel ? `<button class="stage-btn" onclick="handleStageAdvance(${job.id}, '${nextStage}')">→ ${nextStageLabel}</button>` : ''}
        ${job.stage !== 'rejected' ? `<button class="stage-btn" onclick="handleStageAdvance(${job.id}, 'rejected')">Reject</button>` : ''}
        <button class="stage-btn" onclick="handleGenerateOutreachFromCard(${job.id})">✉️ Outreach</button>
        <button class="stage-btn delete" onclick="handleDeleteJob(${job.id})">🗑️</button>
      </div>
      ${job.url ? `<a href="${job.url}" target="_blank" class="job-card-url">🔗 ${job.url}</a>` : ''}
    </div>
  `;
}

// ============================================================
// SCORE OUTPUT
// ============================================================

function renderScoreOutput(score, job) {
  const card = document.getElementById('score-card');
  const output = document.getElementById('score-output');

  const ghostLevel = score.ghostRisk.level;
  const fitLevel = score.fitScore.level;

  const ghostClass = ghostLevel === 'low' ? 'high' : ghostLevel === 'medium' ? 'mid' : 'low';
  const fitClass = fitLevel === 'high' ? 'high' : fitLevel === 'medium' ? 'mid' : 'low';

  output.innerHTML = `
    <div class="score-summary">
      <div class="score-circle ${fitClass}">
        <div class="score-num" style="color:${fitLevel === 'high' ? 'var(--success)' : fitLevel === 'medium' ? 'var(--warning)' : 'var(--accent2)'}">${score.fitScore.score}/10</div>
        <div class="score-lbl">Fit</div>
      </div>
      <div class="score-circle ${ghostClass}">
        <div class="score-num" style="color:${ghostLevel === 'low' ? 'var(--success)' : ghostLevel === 'medium' ? 'var(--warning)' : 'var(--accent2)'}">${10 - score.ghostRisk.score}/10</div>
        <div class="score-lbl">Real Job</div>
      </div>
      <div style="flex:1;">
        <div style="font-weight:600;margin-bottom:4px;">${job.title} @ ${job.company}</div>
        <div class="score-badge ${getRecommendationClass(score.applyRecommendation)}" style="display:inline-block;margin-bottom:8px;">${getRecommendationLabel(score.applyRecommendation)}</div>
        <div style="font-size:13px;color:var(--muted);">${score.applyReason}</div>
      </div>
    </div>

    <div class="section-label">Ghost Job Signals</div>
    <div class="score-details" style="margin-bottom:16px;">
      ${score.ghostRisk.signals.length === 0
        ? `<div class="score-row"><span style="color:var(--success)">✅ No ghost signals detected</span></div>`
        : score.ghostRisk.signals.map(s => `
            <div class="score-row">
              <span style="color:var(--accent2)">⚠️</span>
              <span style="font-size:13px;">${s}</span>
            </div>
          `).join('')
      }
    </div>

    <div class="section-label">Profile Fit</div>
    <div class="score-details" style="margin-bottom:16px;">
      ${score.fitScore.matches.map(m => `
        <div class="score-row">
          <div class="score-row-label">✅ Match</div>
          <div>${m}</div>
        </div>
      `).join('')}
      ${score.fitScore.gaps.map(g => `
        <div class="score-row">
          <div class="score-row-label">⚠️ Gap</div>
          <div style="color:var(--muted);">${g}</div>
        </div>
      `).join('')}
    </div>

    <div class="section-label">How to Stand Out</div>
    <div style="display:flex;flex-direction:column;gap:6px;">
      ${score.tipsToStandOut.map(tip => `
        <div style="padding:8px 12px;background:var(--surface2);border-radius:6px;font-size:13px;border-left:2px solid var(--accent);">
          ${tip}
        </div>
      `).join('')}
    </div>
  `;

  card.style.display = 'block';
}

// ============================================================
// OUTREACH
// ============================================================

function renderOutreachJobSelect() {
  const select = document.getElementById('outreach-job-select');
  const jobs = state.jobs;
  select.innerHTML = '<option value="">— Select a job —</option>' +
    jobs.map(j => `<option value="${j.id}">${j.title} @ ${j.company}</option>`).join('');
}

function renderOutreachResult(message) {
  const card = document.getElementById('outreach-result-card');
  const output = document.getElementById('outreach-output');

  output.innerHTML = `
    <div class="outreach-message">${message}</div>
    <div class="outreach-tips">
      <div class="outreach-tip">Personalise [Name] before sending</div>
      <div class="outreach-tip">Send connection requests between 9–11 AM for best response rates</div>
      <div class="outreach-tip">Follow up once after 5–7 days if no response — then move on</div>
    </div>
  `;

  card.style.display = 'block';
  document.getElementById('btn-copy-outreach').dataset.message = message;
}
