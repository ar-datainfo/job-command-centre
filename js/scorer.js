// ============================================================
// JOB SCORER
// Uses Claude API to score ghost risk + profile fit
// ============================================================

async function scoreJob(job) {
  const apiKey = getApiKey();
  if (!apiKey) return buildFallbackScore(job);

  const daysSincePosted = job.datePosted
    ? Math.floor((new Date() - new Date(job.datePosted)) / (1000 * 60 * 60 * 24))
    : null;

  const prompt = `You are a job search assistant helping Anirudh, a 28-year-old MS Business Analytics graduate from UTD (University of Texas at Dallas), now based in Bengaluru, India. He is targeting Business Analyst and Data Analyst roles.

HIS PROFILE:
- Degree: ${PROFILE.degree}
- Skills: ${PROFILE.skills.join(', ')}
- Projects: ${PROFILE.projects.slice(0,5).join(' | ')}
- Experience level: Fresh graduate with strong project portfolio

JOB TO SCORE:
- Title: ${job.title}
- Company: ${job.company}
- Platform: ${job.platform}
- Date Posted: ${job.datePosted || 'Unknown'} (${daysSincePosted !== null ? daysSincePosted + ' days ago' : 'unknown date'})
- Salary: ${job.salary || 'Not listed'}
- URL: ${job.url || 'Not provided'}
- JD / Notes: ${job.description || job.notes || 'No description provided'}

Score this job on three dimensions and return ONLY valid JSON, no markdown:
{
  "ghostRisk": {
    "score": <1-10 where 10 = definitely ghost>,
    "level": "low|medium|high",
    "signals": ["list of ghost signals found"],
    "verdict": "one sentence"
  },
  "fitScore": {
    "score": <1-10 where 10 = perfect fit>,
    "level": "low|medium|high",
    "matches": ["skills/experience that match"],
    "gaps": ["requirements you may lack"],
    "verdict": "one sentence"
  },
  "applyRecommendation": "apply_now|apply_with_tailoring|low_priority|skip",
  "applyReason": "2 sentences explaining recommendation",
  "tipsToStandOut": ["2-3 specific tips for this application based on his profile"]
}`;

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
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();
    if (data.error) throw new Error(data.error.message);

    const text = data.content.map(i => i.text || '').join('').replace(/```json|```/g, '').trim();
    return JSON.parse(text);
  } catch (e) {
    console.error('Scoring failed:', e);
    return buildFallbackScore(job);
  }
}

function buildFallbackScore(job) {
  const daysSince = job.datePosted
    ? Math.floor((new Date() - new Date(job.datePosted)) / (1000 * 60 * 60 * 24))
    : 0;

  const ghostHigh = daysSince > 21 || !job.salary;
  const ghostScore = ghostHigh ? 7 : 4;

  return {
    ghostRisk: {
      score: ghostScore,
      level: ghostHigh ? 'high' : 'medium',
      signals: [
        ...(daysSince > 21 ? [`Posted ${daysSince} days ago — high ghost risk`] : []),
        ...(!job.salary ? ['No salary range listed'] : []),
        ...(!job.description ? ['No job description provided for analysis'] : [])
      ],
      verdict: ghostHigh ? 'Proceed with caution — ghost signals detected.' : 'Moderate risk — worth applying if role fits.'
    },
    fitScore: {
      score: 7,
      level: 'high',
      matches: ['MS Business Analytics from UTD', 'Strong project portfolio', 'SQL, Python, Tableau skills'],
      gaps: ['Add API key for detailed fit analysis'],
      verdict: 'Add your Anthropic API key for a personalised fit score.'
    },
    applyRecommendation: 'apply_with_tailoring',
    applyReason: 'Based on your profile, this role appears worth applying to. Add API key for detailed analysis.',
    tipsToStandOut: [
      'Lead with your most relevant project in the cover note',
      'Customise your resume summary to match the JD keywords',
      'Find the hiring manager on LinkedIn and send a connection request'
    ]
  };
}
