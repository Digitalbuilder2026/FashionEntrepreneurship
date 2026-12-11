# Fetch tips (lessons from this project)
Sources: https://code.claude.com/docs/en/costs ("write specific prompts", delegate verbose work) + what happened while building knowledge/ in this repo.
- **Check local first:** `grep -ril "<word>" docs knowledge` costs almost nothing; a web page costs thousands of tokens.
- **MDN pages carry huge browser-compatibility tables.** When scraping, keep only the article: Firecrawl `onlyMainContent: true` and `excludeTags: ["table", ".bc-table", "#browser_compatibility"]`, or read the saved note.
- **docs.opencv.org** refused direct curl from the cloud container (proxy). Firecrawl scrape worked. Don't hunt mirrors of the same page.
- Pin versions in links (OpenCV 4.13.0 docs; app vendors 4.12.0 — say which when it matters).
- Quote ≤2 sentences; paraphrase the rest; put the link right after the claim.
- If two official pages disagree, report both with dates; don't pick silently.
- Answer in ≤15 lines: answer first, then source, then "Not verified:" for anything you couldn't confirm.
