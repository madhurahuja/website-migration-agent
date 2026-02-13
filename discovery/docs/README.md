# Website Discovery Workflow

## Overview

The **Website Discovery - Sitemap Only** workflow is an n8n automation that discovers all pages on a website by:
1. Fetching and parsing the `robots.txt` file to find sitemap URLs
2. Downloading and parsing each sitemap XML file
3. Extracting, deduplicating, filtering, and prioritizing all discovered URLs

This workflow outputs a clean, prioritized list of URLs ready for content extraction.

---

## Workflow Architecture

```mermaid
graph LR
    A[Manual Trigger] --> B[Set Base URL]
    B --> C[Fetch robots.txt]
    C --> D[Parse robots.txt]
    D --> E[Split Sitemap URLs]
    E --> F[Prepare Sitemap URL]
    F --> G[Fetch Sitemap]
    G --> H[Parse Sitemap XML]
    H --> I[Refine & Prioritize URLs]
```

---

## Node Details

### 1. **Manual Trigger**
- **Type**: `n8n-nodes-base.manualTrigger`
- **Purpose**: Initiates the workflow when you click "Test workflow" or "Execute Workflow"
- **Output**: Single item to start the execution

### 2. **Set Base URL**
- **Type**: `n8n-nodes-base.set`
- **Purpose**: Defines the target website URL
- **Configuration**:
  - Variable: `base_url`
  - Default: `https://workforce.equifax.com`
- **Output**: `{ base_url: "https://workforce.equifax.com" }`

> [!TIP]
> Modify the `base_url` value in this node to discover URLs from different websites.

### 3. **Fetch robots.txt**
- **Type**: `n8n-nodes-base.httpRequest`
- **Purpose**: Downloads the website's `robots.txt` file
- **Configuration**:
  - URL: `{{ $json.base_url }}/robots.txt`
  - Options: Full response, never error (handles 404s gracefully)
- **Output**: HTTP response with `robots.txt` content or error status

### 4. **Parse robots.txt**
- **Type**: `n8n-nodes-base.code` (JavaScript)
- **Purpose**: Extracts sitemap URLs from the `robots.txt` content
- **Logic**:
  - Uses regex to find lines starting with `Sitemap:`
  - Deduplicates sitemap URLs using a Set
  - Returns array of sitemap URLs
- **Output**: 
  ```json
  {
    "base_url": "https://example.com",
    "sitemap_urls": ["https://example.com/sitemap.xml", "..."],
    "has_sitemaps": true
  }
  ```

### 5. **Split Sitemap URLs**
- **Type**: `n8n-nodes-base.splitOut`
- **Purpose**: Converts the sitemap URLs array into individual items for parallel processing
- **Configuration**: Splits on `sitemap_urls` field
- **Output**: One item per sitemap URL

### 6. **Prepare Sitemap URL**
- **Type**: `n8n-nodes-base.code` (JavaScript)
- **Purpose**: Normalizes and validates sitemap URLs before fetching
- **Logic**:
  - Handles different input formats
  - Validates URL format (must start with `http`)
  - Logs errors for invalid URLs
- **Output**: 
  ```json
  {
    "url": "https://example.com/sitemap.xml",
    "base_url": "https://example.com",
    "sitemap_urls": "https://example.com/sitemap.xml"
  }
  ```

### 7. **Fetch Sitemap**
- **Type**: `n8n-nodes-base.httpRequest`
- **Purpose**: Downloads each sitemap XML file
- **Configuration**:
  - Method: GET
  - URL: `{{ $json.url }}`
  - Options: Full response, never error
- **Output**: HTTP response with XML content

### 8. **Parse Sitemap XML**
- **Type**: `n8n-nodes-base.code` (JavaScript)
- **Purpose**: Extracts page URLs from sitemap XML
- **Logic**:
  - Uses regex to find all `<loc>` tags
  - Filters out sitemap index files (`.xml` extensions)
  - Only processes successful responses (status 200)
- **Output**: Array of items, one per page URL:
  ```json
  {
    "url": "https://example.com/page",
    "source": "sitemap",
    "base_url": "https://example.com"
  }
  ```

### 9. **Refine & Prioritize URLs**
- **Type**: `n8n-nodes-base.code` (JavaScript)
- **Purpose**: Final processing of discovered URLs
- **Logic**:
  1. **Deduplication**: Removes duplicate URLs
  2. **Filtering**: Excludes unwanted URLs (admin pages, feeds, PDFs, etc.)
  3. **Prioritization**: Assigns priority levels (high/medium/low)
  4. **Sorting**: Orders by priority
- **Output**: Single item with complete discovery results:
  ```json
  {
    "base_url": "https://example.com",
    "urls": [
      {
        "url": "https://example.com/about",
        "source": "sitemap",
        "priority": "high"
      }
    ],
    "total_urls": 42,
    "discovery_complete": true
  }
  ```

---

## URL Filtering Rules

The workflow automatically excludes URLs matching these patterns:

| Pattern | Example | Reason |
|---------|---------|--------|
| `/wp-admin/` | `/wp-admin/dashboard` | Admin interface |
| `/wp-login` | `/wp-login.php` | Login page |
| `/login` | `/user/login` | Authentication |
| `/admin` | `/admin/settings` | Admin area |
| `.pdf`, `.zip`, `.exe`, `.dmg` | `/docs/file.pdf` | Binary files |
| `?.*logout` | `/dashboard?logout=1` | Logout actions |
| `/feed/` | `/blog/feed/rss` | RSS/Atom feeds |
| `/tag/` | `/tag/technology` | Tag archives |
| `/author/` | `/author/john-doe` | Author archives |

---

## URL Priority Levels

URLs are automatically prioritized based on their path:

### **High Priority**
- Homepage (`/`)
- `/about`
- `/pricing`
- `/contact`
- `/services`
- `/products`

### **Medium Priority**
- `/blog`
- `/news`
- `/features`

### **Low Priority**
- All other URLs

> [!NOTE]
> URLs are sorted by priority (high → medium → low) in the final output, making it easy to process the most important pages first.

---

## Usage

### Running the Workflow

1. Open the workflow in n8n
2. Update the `base_url` in the **Set Base URL** node if needed
3. Click **"Test workflow"** or **"Execute Workflow"**
4. View results in the **Refine & Prioritize URLs** node output

### Expected Output

The workflow produces a structured object containing:

```json
{
  "base_url": "https://example.com",
  "urls": [
    {
      "url": "https://example.com/",
      "source": "sitemap",
      "priority": "high"
    },
    {
      "url": "https://example.com/about",
      "source": "sitemap",
      "priority": "high"
    }
  ],
  "total_urls": 150,
  "discovery_complete": true
}
```

### Handling Errors

The workflow is designed to be fault-tolerant:

- **No robots.txt**: Workflow continues (returns empty sitemap list)
- **Invalid sitemaps**: Logs errors but continues processing other sitemaps
- **HTTP errors**: Captured but don't stop execution (status codes checked)

---

## Customization

### Change Target Website

Edit the **Set Base URL** node:
```json
{
  "assignments": {
    "assignments": [
      {
        "name": "base_url",
        "value": "https://your-website.com"
      }
    ]
  }
}
```

### Modify Exclusion Patterns

Edit the `excludePatterns` array in the **Refine & Prioritize URLs** node:
```javascript
const excludePatterns = [
  /\/wp-admin\//i,
  /\/custom-pattern/i,
  // Add your patterns here
];
```

### Adjust Priority Rules

Edit the `prioritize()` function in the **Refine & Prioritize URLs** node:
```javascript
const prioritize = (url) => {
  const urlLower = url.toLowerCase();
  
  if (urlLower.includes('/your-important-page')) return 'high';
  // Add custom rules
  
  return 'low';
};
```

---

## Technical Details

- **n8n Version**: Compatible with n8n v1.0+
- **Execution Order**: v1 (sequential)
- **Node Types**: Manual Trigger, HTTP Request, Code, Set, SplitOut
- **Language**: JavaScript (ES6+)
- **Error Handling**: Graceful degradation with `neverError: true`

---

## Next Steps

After discovering URLs with this workflow, you can:

1. **Manual Processing**: Copy the URL list and process it with your own tools
2. **Integration**: Pass the output to another workflow or service
3. **Content Extraction**: Feed the prioritized URLs to a content extraction workflow

> [!IMPORTANT]
> This workflow only performs discovery. It does not extract or migrate content. Use the output for subsequent processing steps.

---

## Troubleshooting

### No URLs Discovered

- Verify the website has a `robots.txt` file
- Check that sitemaps are listed in `robots.txt`
- Ensure sitemap URLs are accessible (not password-protected)

### Duplicate URLs

- The workflow automatically deduplicates URLs
- If you see duplicates, check the deduplication logic in **Refine & Prioritize URLs**

### Missing Important Pages

- The website may not include all pages in sitemaps
- Consider adding crawler-based discovery for comprehensive coverage
- Check if certain sections are excluded from sitemaps

---

## File Location

**Workflow File**: [`discovery-phase-workflow.json`](file:///f:/github/website-migration-agent/discovery/workflow/discovery-phase-workflow.json)

Import this file into n8n to use the workflow.
