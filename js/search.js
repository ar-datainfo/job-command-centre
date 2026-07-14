// ============================================================
// SEARCH AGGREGATOR
// Builds platform-specific URLs and opens them in new tabs
// ============================================================

function buildSearchURLs(query, location, platforms) {
  const q = encodeURIComponent(query);
  const loc = encodeURIComponent(location);
  const urls = [];

  if (platforms.includes('linkedin')) {
    urls.push({
      platform: 'LinkedIn',
      url: `https://www.linkedin.com/jobs/search/?keywords=${q}&location=${loc}&f_TPR=r604800&sortBy=DD`,
      tip: 'Filter: Past week, turn off Easy Apply'
    });
  }

  if (platforms.includes('naukri')) {
    urls.push({
      platform: 'Naukri',
      url: `https://www.naukri.com/${query.toLowerCase().replace(/\s+/g, '-')}-jobs-in-${location.toLowerCase().replace(/\s+/g, '-')}?jobAge=7`,
      tip: 'Filter: Freshness 1–7 days'
    });
  }

  if (platforms.includes('instahyre')) {
    urls.push({
      platform: 'Instahyre',
      url: `https://www.instahyre.com/search-jobs/?q=${q}&l=${loc}`,
      tip: 'Good for startups — roles tend to be active'
    });
  }

  if (platforms.includes('indeed')) {
    urls.push({
      platform: 'Indeed',
      url: `https://in.indeed.com/jobs?q=${q}&l=${loc}&fromage=7`,
      tip: 'Filter: Last 7 days'
    });
  }

  if (platforms.includes('wellfound')) {
    urls.push({
      platform: 'Wellfound',
      url: `https://wellfound.com/jobs?q=${q}&l=${loc}`,
      tip: 'Best for funded startups'
    });
  }

  if (platforms.includes('google')) {
    urls.push({
      platform: 'Google Jobs',
      url: `https://www.google.com/search?q=${q}+jobs+in+${loc}&ibp=htl;jobs`,
      tip: 'Aggregates all platforms — filter by date'
    });
  }

  return urls;
}

function openSearches(query, location, platforms) {
  const urls = buildSearchURLs(query, location, platforms);
  if (urls.length === 0) return;

  // Small delay between tabs so browser doesn't block
  urls.forEach((item, i) => {
    setTimeout(() => {
      window.open(item.url, '_blank');
    }, i * 300);
  });

  return urls;
}
