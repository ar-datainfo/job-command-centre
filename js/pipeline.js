// ============================================================
// PIPELINE LOGIC
// Kanban stage transitions and filtering
// ============================================================

function getNextStage(currentStage) {
  const order = ['saved', 'applied', 'followed-up', 'interview', 'offer'];
  const idx = order.indexOf(currentStage);
  return idx < order.length - 1 ? order[idx + 1] : null;
}

function getFilteredJobs(searchText, stageFilter) {
  let jobs = [...state.jobs];

  if (stageFilter && stageFilter !== 'all') {
    jobs = jobs.filter(j => j.stage === stageFilter);
  }

  if (searchText) {
    const q = searchText.toLowerCase();
    jobs = jobs.filter(j =>
      j.title.toLowerCase().includes(q) ||
      j.company.toLowerCase().includes(q) ||
      (j.notes || '').toLowerCase().includes(q)
    );
  }

  return jobs;
}

function getScoreTagClass(score) {
  if (!score) return '';
  const fit = score.fitScore?.score || 0;
  if (fit >= 7) return 'tag-score-high';
  if (fit >= 4) return 'tag-score-mid';
  return 'tag-score-low';
}

function getScoreLabel(score) {
  if (!score) return 'Unscored';
  const fit = score.fitScore?.score || 0;
  return `Fit: ${fit}/10`;
}

function getRecommendationLabel(rec) {
  const map = {
    apply_now: '✅ Apply Now',
    apply_with_tailoring: '✏️ Tailor & Apply',
    low_priority: '⚠️ Low Priority',
    skip: '❌ Skip'
  };
  return map[rec] || '—';
}

function getRecommendationClass(rec) {
  const map = {
    apply_now: 'badge-green',
    apply_with_tailoring: 'badge-yellow',
    low_priority: 'badge-yellow',
    skip: 'badge-red'
  };
  return map[rec] || '';
}
