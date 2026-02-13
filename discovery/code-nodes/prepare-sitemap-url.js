// Prepare Sitemap URL for HTTP Request
// This node ensures the URL is properly formatted for the next HTTP Request node

const items = $input.all();
const results = [];

for (const item of items) {
    const sitemapUrl = item.json.sitemap_urls || item.json;
    const baseUrl = item.json.base_url;

    // Ensure we have a valid URL string
    let url = '';
    if (typeof sitemapUrl === 'string') {
        url = sitemapUrl;
    } else if (typeof sitemapUrl === 'object' && sitemapUrl.sitemap_urls) {
        url = sitemapUrl.sitemap_urls;
    }

    results.push({
        json: {
            url: url,
            base_url: baseUrl
        }
    });
}

return results;
