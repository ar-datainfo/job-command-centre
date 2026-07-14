// ============================================================
// OUTREACH GENERATOR
// Uses Claude API to write tailored messages
// ============================================================

const MESSAGE_TYPE_LABELS = {
  connection: 'LinkedIn Connection Request',
  recruiter: 'Recruiter InMail',
  referral: 'Referral Ask',
  followup: 'Follow-up After Applying',
  cold: 'Cold Outreach to Analyst'
};

const MESSAGE_TYPE_INSTRUCTIONS = {
  connection: 'Write a short LinkedIn connection request note (max 300 characters). Introduce Anirudh briefly, mention the specific role/company, and end with a genuine question or reason to connect. No job begging.',
  recruiter: 'Write a recruiter InMail (4-6 sentences). Professional, specific about the role, highlights 1-2 standout achievements from his portfolio, and ends with a clear ask for a conversation.',
  referral: 'Write a referral ask message to someone who works at the company (3-4 sentences). Warm, genuine, not pushy. Asks if they would be comfortable referring him for the role.',
  followup: 'Write a follow-up message after applying (3-4 sentences). Sent to the hiring manager. Reaffirms interest, adds one specific insight about the company, keeps it brief.',
  cold: 'Write a cold outreach message to a Data/Business Analyst at the company (4-5 sentences). Not asking for a job — asking for a 15-minute conversation to learn about their experience. Genuine and specific.'
};

async function generateOutreachMessage(job, recipient, messageType, extra) {
  const apiKey = getApiKey();
  if (!apiKey) return buildFallbackMessage(job, messageType);

  const instructions = MESSAGE_TYPE_INSTRUCTIONS[messageType] || MESSAGE_TYPE_INSTRUCTIONS.connection;

  const prompt = `You are writing a job outreach message for Anirudh, a 28-year-old MS Business Analytics graduate from UTD, now based in Bengaluru, India.

HIS PROFILE:
- Degree: MS Business Analytics, University of Texas at Dallas (UTD)
- Skills: Python, SQL, Tableau, Machine Learning, A/B Testing, LangChain, GPT-4o
- Standout projects: Collapse Signature (4,999 years of civilisational data, ML), Flight Delay Prediction (XGBoost, 4 Tableau dashboards), Sales Funnel Analysis (109M rows, pure SQL), RAG Document Assistant (GPT-4o, LangChain)
- GitHub: github.com/anirudh-rs
- Tone: Professional but human — not corporate, not begging

TARGET JOB:
- Role: ${job.title}
- Company: ${job.company}
- Platform: ${job.platform}
- JD context: ${job.description || job.notes || 'Not provided'}

RECIPIENT: ${recipient || 'Hiring Manager / Recruiter'}
MESSAGE TYPE: ${MESSAGE_TYPE_LABELS[messageType]}
ADDITIONAL CONTEXT: ${extra || 'None'}

INSTRUCTIONS: ${instructions}

Write ONLY the message text. No subject line unless it's an email. No preamble. No "Here is your message:" — just the message itself, ready to copy and send.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 500,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();
    if (data.error) throw new Error(data.error.message);

    return data.content.map(i => i.text || '').join('').trim();
  } catch (e) {
    console.error('Outreach generation failed:', e);
    return buildFallbackMessage(job, messageType);
  }
}

function buildFallbackMessage(job, messageType) {
  const templates = {
    connection: `Hi [Name], I'm Anirudh — MS Business Analytics grad from UTD, now based in Bengaluru. I came across the ${job.title} role at ${job.company} and was genuinely interested. I've been building in the analytics space and would love to connect. Would you be open to a quick chat?`,
    recruiter: `Hi [Name], I'm reaching out regarding the ${job.title} position at ${job.company}. I'm a recent MS Business Analytics graduate from UTD with a strong project portfolio including a 109M-row SQL analysis and an ML pipeline with XGBoost and SHAP explainability. I'm based in Bengaluru and actively looking for analyst roles. Would you have 15 minutes for a quick call to discuss the role?`,
    referral: `Hi [Name], I hope you're doing well. I noticed you work at ${job.company} and I recently came across the ${job.title} opening there. I think it's a strong fit for my background in business analytics. Would you be comfortable referring me for the role? I'm happy to share my resume and portfolio. No pressure at all either way.`,
    followup: `Hi [Name], I applied for the ${job.title} role at ${job.company} recently and wanted to follow up with genuine interest. I've been following ${job.company}'s work and believe my analytics background — including building end-to-end ML pipelines and large-scale SQL analyses — could add real value. Would love the chance to connect.`,
    cold: `Hi [Name], I came across your profile while researching ${job.company} and would love to learn from your experience as an analyst there. I'm a recent MS Business Analytics grad from UTD transitioning into industry and I'm genuinely curious about how the analytics function works at ${job.company}. Would you be open to a 15-minute conversation? No ask beyond that.`
  };

  return templates[messageType] || templates.connection;
}
