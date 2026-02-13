// Prepare Sitemap URL for HTTP Request
// This ensures the URL is in a consistent field that n8n can reliably access

const items = $input.all();
const results = [];

for (const item of items) {
    // Get the sitemap URL from wherever it is
    const sitemapUrl = item.json.sitemap_urls || item.json.url;
    const baseUrl = item.json.base_url;

    results.push({
        json: {
            url: sitemapUrl,
            base_url: baseUrl,
            sitemap_urls: sitemapUrl
        }
    });
}

return results;
