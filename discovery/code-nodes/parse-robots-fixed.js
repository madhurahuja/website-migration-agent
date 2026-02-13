// Parse robots.txt and extract sitemap URLs
const items = $input.all();
const results = [];

for (const item of items) {
  const baseUrl = item.json.base_url;
  const statusCode = item.json.statusCode || 404;
  const robotsTxt = item.json.body || '';
  
  let sitemapUrls = [];
  
  if (statusCode === 200 && robotsTxt) {
    // Parse robots.txt line by line
    // Handle both \r\n (Windows) and \n (Unix) line breaks
    const lines = robotsTxt.split(/\r?\n/);
    
    for (const line of lines) {
      const trimmed = line.trim();
      // Look for Sitemap: declarations (case-insensitive)
      if (trimmed.toLowerCase().startsWith('sitemap:')) {
        const sitemapUrl = trimmed.substring(8).trim();
        if (sitemapUrl) {
          sitemapUrls.push(sitemapUrl);
        }
      }
    }
  }
  
  results.push({
    json: {
      base_url: baseUrl,
      sitemap_urls: sitemapUrls,
      has_sitemaps: sitemapUrls.length > 0,
      robots_txt_found: statusCode === 200
    }
  });
}

return results;
