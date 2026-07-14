// ============================================================
// YOUR PROFILE — used for fit scoring and outreach generation
// ============================================================

const PROFILE = {
  name: 'Anirudh',
  degree: 'MS Business Analytics, University of Texas at Dallas (UTD)',
  targetRoles: ['Business Analyst', 'Data Analyst', 'Product Analyst', 'Analytics Consultant'],
  location: 'Bengaluru, India',
  skills: ['Python', 'SQL', 'Tableau', 'Excel', 'Machine Learning', 'Statistics', 'Data Visualisation', 'A/B Testing', 'LangChain', 'GPT-4o', 'Streamlit', 'XGBoost', 'SHAP', 'Pandas', 'NumPy'],
  experience: '0-2 years (MS graduate)',
  projects: [
    'Collapse Signature — 4,999 years of civilisational data, ML, SHAP, 92% accuracy',
    'Flight Delay Prediction — XGBoost, PostgreSQL, SHAP, 4 Tableau dashboards',
    'Sales Funnel Analysis — 109M rows, pure SQL, 3 Tableau dashboards',
    'Earthquake Risk Dashboard — live USGS API, real-time Streamlit app',
    'RAG Document Assistant — GPT-4o, LangChain, ChromaDB',
    'Retail Customer Segmentation — RFM, K-Means, 28M+ transactions',
    'HR Attrition Analysis — SHAP explainability, BLS API',
    'A/B Testing Framework — pure SQL, z-score, Netflix/Airbnb methodology',
    'Pokémon Meta Tracker — XGBoost, ROC-AUC 0.94',
    'AI Smart Home Analytics — IoT, anomaly detection',
    'AI Stem Separator — audio ML'
  ],
  github: 'https://github.com/anirudh-rs'
};

// ============================================================
// PIPELINE STAGES
// ============================================================

const STAGES = [
  { id: 'saved',       label: 'Saved',        color: '#7c6af7', emoji: '📌' },
  { id: 'applied',     label: 'Applied',       color: '#6af7c8', emoji: '📤' },
  { id: 'followed-up', label: 'Followed Up',   color: '#f7c96a', emoji: '📬' },
  { id: 'interview',   label: 'Interview',     color: '#f7b96a', emoji: '🎯' },
  { id: 'offer',       label: 'Offer',         color: '#6af7a0', emoji: '🎉' },
  { id: 'rejected',    label: 'Rejected',      color: '#f76a8a', emoji: '❌' }
];

// ============================================================
// GHOST JOB SIGNALS — used in scoring
// ============================================================

const GHOST_SIGNALS = {
  oldPosting: 'Job posted more than 21 days ago',
  noSalary: 'No salary range listed',
  genericJD: 'Job description is generic with no specific team/tech details',
  easyApply: 'Easy Apply only (500+ applicants likely)',
  reposted: 'Role appears to have been reposted multiple times'
};
