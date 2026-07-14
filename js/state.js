// ============================================================
// STATE MANAGEMENT
// ============================================================

const STORAGE_KEY = 'jcc_life2_state';
const API_KEY_STORAGE = 'jcc_api_key';

const DEFAULT_STATE = {
  jobs: [],
  nextId: 1
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { console.warn('Load failed:', e); }
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) { console.warn('Save failed:', e); }
}

// API KEY
function getApiKey() { return localStorage.getItem(API_KEY_STORAGE) || ''; }
function setApiKey(key) { localStorage.setItem(API_KEY_STORAGE, key.trim()); }
function clearApiKey() { localStorage.removeItem(API_KEY_STORAGE); }

// JOB CRUD
function addJob(job) {
  job.id = state.nextId++;
  job.stage = 'saved';
  job.addedAt = new Date().toISOString();
  job.score = null;
  state.jobs.unshift(job);
  saveState();
  return job;
}

function updateJobStage(id, stage) {
  const job = state.jobs.find(j => j.id === id);
  if (job) {
    job.stage = stage;
    job.updatedAt = new Date().toISOString();
    saveState();
  }
}

function updateJobScore(id, score) {
  const job = state.jobs.find(j => j.id === id);
  if (job) { job.score = score; saveState(); }
}

function deleteJob(id) {
  state.jobs = state.jobs.filter(j => j.id !== id);
  saveState();
}

function clearRejected() {
  state.jobs = state.jobs.filter(j => j.stage !== 'rejected');
  saveState();
}

function getJobsByStage(stage) {
  return state.jobs.filter(j => j.stage === stage);
}

function getStats() {
  return {
    saved: state.jobs.filter(j => j.stage === 'saved').length,
    applied: state.jobs.filter(j => ['applied','followed-up','interview','offer'].includes(j.stage)).length,
    interview: state.jobs.filter(j => j.stage === 'interview').length,
    offer: state.jobs.filter(j => j.stage === 'offer').length
  };
}

// EXPORT / IMPORT
function exportState() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `job-command-centre-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importStateFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      try {
        state = JSON.parse(e.target.result);
        saveState();
        resolve(state);
      } catch (err) { reject(err); }
    };
    reader.readAsText(file);
  });
}

function resetAllState() {
  localStorage.removeItem(STORAGE_KEY);
  state = JSON.parse(JSON.stringify(DEFAULT_STATE));
  saveState();
}
