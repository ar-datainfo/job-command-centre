// ============================================================
// APP — init & event handlers
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  // Set today's date as default for job date
  document.getElementById('job-date').value = new Date().toISOString().slice(0, 10);
  renderAll();
  bindEvents();
});

// ============================================================
// EVENT BINDING
// ============================================================

function bindEvents() {

  // API KEY
  document.getElementById('btn-save-key').addEventListener('click', () => {
    const val = document.getElementById('api-key-input').value.trim();
    if (!val || val.startsWith('•')) return;
    if (!val.startsWith('sk-ant-')) {
      alert('That doesn\'t look like an Anthropic key — it should start with sk-ant-');
      return;
    }
    setApiKey(val);
    renderApiKeyBanner();
  });

  document.getElementById('btn-clear-key').addEventListener('click', () => {
    if (!confirm('Clear API key?')) return;
    clearApiKey();
    renderApiKeyBanner();
  });

  // TOP TABS
  document.querySelectorAll('.top-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.top-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('view-' + tab.dataset.view).classList.add('active');
    });
  });

  // SEARCH
  document.getElementById('btn-search').addEventListener('click', () => {
    const query = document.getElementById('search-query').value.trim() || 'Business Analyst';
    const location = document.getElementById('search-location').value.trim() || 'Bengaluru';
    const platforms = Array.from(document.querySelectorAll('.platform-check input:checked')).map(el => el.value);

    if (platforms.length === 0) {
      alert('Select at least one platform.');
      return;
    }

    const opened = openSearches(query, location, platforms);
    if (opened.length > 0) {
      alert(`Opening ${opened.length} search tabs.\n\nRemember:\n• Filter by Past 7 days on every platform\n• Turn off Easy Apply on LinkedIn\n• Skip anything 30+ days old`);
    }
  });

  // ADD JOB
  document.getElementById('btn-add-job').addEventListener('click', handleAddJob);

  // PIPELINE SEARCH & FILTER
  document.getElementById('pipeline-search').addEventListener('input', e => {
    renderKanban(e.target.value, document.getElementById('pipeline-filter').value);
  });

  document.getElementById('pipeline-filter').addEventListener('change', e => {
    renderKanban(document.getElementById('pipeline-search').value, e.target.value);
  });

  document.getElementById('btn-clear-rejected').addEventListener('click', () => {
    if (!confirm('Remove all rejected jobs?')) return;
    clearRejected();
    renderKanban();
    renderStats();
    renderOutreachJobSelect();
  });

  // OUTREACH GENERATE
  document.getElementById('btn-generate-outreach').addEventListener('click', handleGenerateOutreach);

  // COPY OUTREACH
  document.getElementById('btn-copy-outreach').addEventListener('click', (e) => {
    const message = e.target.dataset.message;
    if (!message) return;
    navigator.clipboard.writeText(message).then(() => {
      e.target.textContent = '✅ Copied!';
      setTimeout(() => { e.target.textContent = '📋 Copy'; }, 2000);
    });
  });

  // EXPORT / IMPORT
  document.getElementById('btn-export').addEventListener('click', exportState);

  document.getElementById('btn-import-trigger').addEventListener('click', () => {
    document.getElementById('import-file').click();
  });

  document.getElementById('import-file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      await importStateFromFile(file);
      renderAll();
      alert('✅ State imported successfully.');
    } catch {
      alert('❌ Invalid JSON file.');
    }
    e.target.value = '';
  });

  document.getElementById('btn-reset-all').addEventListener('click', () => {
    if (!confirm('⚠️ Delete ALL jobs and data? Export first to back up.')) return;
    resetAllState();
    renderAll();
    document.getElementById('score-card').style.display = 'none';
    document.getElementById('outreach-result-card').style.display = 'none';
  });
}

// ============================================================
// ADD JOB HANDLER
// ============================================================

async function handleAddJob() {
  const title = document.getElementById('job-title').value.trim();
  const company = document.getElementById('job-company').value.trim();

  if (!title || !company) {
    alert('Job title and company are required.');
    return;
  }

  const job = {
    title,
    company,
    platform: document.getElementById('job-platform').value,
    url: document.getElementById('job-url').value.trim(),
    datePosted: document.getElementById('job-date').value,
    salary: document.getElementById('job-salary').value.trim(),
    description: document.getElementById('job-description').value.trim(),
    notes: document.getElementById('job-notes').value.trim()
  };

  const savedJob = addJob(job);

  // Score it
  const loading = document.getElementById('loading-score');
  const btn = document.getElementById('btn-add-job');
  loading.classList.add('visible');
  btn.disabled = true;
  btn.textContent = 'Scoring...';

  const score = await scoreJob(savedJob);
  updateJobScore(savedJob.id, score);

  loading.classList.remove('visible');
  btn.disabled = false;
  btn.textContent = '➕ Add & Score Job';

  // Render score
  renderScoreOutput(score, savedJob);
  renderKanban();
  renderStats();
  renderOutreachJobSelect();

  // Clear form
  document.getElementById('job-title').value = '';
  document.getElementById('job-company').value = '';
  document.getElementById('job-url').value = '';
  document.getElementById('job-salary').value = '';
  document.getElementById('job-description').value = '';
  document.getElementById('job-notes').value = '';
  document.getElementById('job-date').value = new Date().toISOString().slice(0, 10);

  // Switch to pipeline view
  setTimeout(() => {
    document.querySelectorAll('.top-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelector('[data-view="pipeline"]').classList.add('active');
    document.getElementById('view-pipeline').classList.add('active');
  }, 1500);
}

// ============================================================
// STAGE HANDLERS (called from kanban cards)
// ============================================================

function handleStageAdvance(id, newStage) {
  updateJobStage(id, newStage);
  renderKanban(
    document.getElementById('pipeline-search').value,
    document.getElementById('pipeline-filter').value
  );
  renderStats();
}

function handleDeleteJob(id) {
  if (!confirm('Remove this job?')) return;
  deleteJob(id);
  renderKanban();
  renderStats();
  renderOutreachJobSelect();
}

function handleGenerateOutreachFromCard(id) {
  // Switch to outreach tab and pre-select this job
  document.querySelectorAll('.top-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelector('[data-view="outreach"]').classList.add('active');
  document.getElementById('view-outreach').classList.add('active');
  document.getElementById('outreach-job-select').value = id;
}

// ============================================================
// OUTREACH HANDLER
// ============================================================

async function handleGenerateOutreach() {
  const jobId = parseInt(document.getElementById('outreach-job-select').value);
  if (!jobId) { alert('Select a job first.'); return; }

  const job = state.jobs.find(j => j.id === jobId);
  if (!job) { alert('Job not found.'); return; }

  const recipient = document.getElementById('outreach-recipient').value.trim();
  const messageType = document.getElementById('outreach-type').value;
  const extra = document.getElementById('outreach-extra').value.trim();

  const loading = document.getElementById('loading-outreach');
  const btn = document.getElementById('btn-generate-outreach');
  loading.classList.add('visible');
  btn.disabled = true;
  btn.textContent = 'Writing...';

  const message = await generateOutreachMessage(job, recipient, messageType, extra);

  loading.classList.remove('visible');
  btn.disabled = false;
  btn.textContent = '✉️ Generate Message';

  renderOutreachResult(message);
}
