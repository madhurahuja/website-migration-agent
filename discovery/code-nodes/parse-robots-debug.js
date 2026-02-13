// DEBUG VERSION - Parse robots.txt and extract sitemap URLs
// This version includes console logging to help debug

const items = $input.all();
const results = [];

// DEBUG: Log what we received
console.log('=== DEBUG: Parse Robots.txt ===');
console.log('Number of items received:', items.length);

for (const item of items) {
    console.log('Item data:', JSON.stringify(item, null, 2));

    const baseUrl = item.json.base_url;
    const statusCode = item.json.statusCode || 404;
    const robotsTxt = item.json.body || '';

    console.log('Base URL:', baseUrl);
    console.log('Status Code:', statusCode);
    console.log('Robots.txt length:', robotsTxt.length);
    console.log('Robots.txt content:', robotsTxt);

    // Use a Set to automatically handle duplicates
    const sitemapUrls = new Set();

    if (statusCode === 200 && robotsTxt) {
        // Regex explanation:
        // ^\s* : Start of line, optional whitespace
        // sitemap:    : Literal "sitemap:" (case insensitive via flag)
        // \s* : Optional whitespace after colon
        // ([^\s#]+)   : Capture Group 1 - match anything that ISN'T whitespace or a hash (#)
        const regex = /^\s*sitemap:\s*([^\s#]+)/gim;

        let match;
        let matchCount = 0;
        // Iterate through all matches in the text
        while ((match = regex.exec(robotsTxt)) !== null) {
            matchCount++;
            console.log('Match #' + matchCount + ':', match[1]);
            if (match[1]) {
                sitemapUrls.add(match[1]);
            }
        }

        console.log('Total matches found:', matchCount);
        console.log('Unique sitemaps:', Array.from(sitemapUrls));
    } else {
        console.log('Skipping parsing - statusCode:', statusCode, 'robotsTxt empty:', !robotsTxt);
    }

    results.push({
        json: {
            base_url: baseUrl,
            // Convert Set back to Array for the JSON output
            sitemap_urls: [...sitemapUrls],
            has_sitemaps: sitemapUrls.size > 0,
            robots_txt_found: statusCode === 200
        }
    });
}

console.log('=== DEBUG: Final Results ===');
console.log(JSON.stringify(results, null, 2));

return results;
