# PDF Proxy Worker

A Cloudflare Worker that acts as a proxy to fetch, cache, and serve PDF files from GitHub Releases. It handles CORS, correctly sets headers for PDF rendering, and supports range requests for efficient loading in PDF viewers.

## How to Use

To access a PDF, simply append the `tag` and `file` query parameters to your worker's URL.

### URL Format

```text
https://<YOUR_WORKER_URL>/?tag=<RELEASE_TAG>&file=<FILE_NAME>
```

### Parameters

- `tag`: The GitHub release tag (e.g., `1.0.1`).
- `file`: The exact name of the PDF file (e.g., `document.pdf`).

### Example Link

If your deployed worker URL is `https://pdf-proxy.your-username.workers.dev`, and you want to fetch `bk2LU7EQMqlY8eCJew_r0.pdf` from release tag `1.0.1`, use the following link:

```text
https://pdf-proxy.your-username.workers.dev/?tag=1.0.1&file=bk2LU7EQMqlY8eCJew_r0.pdf
```

This link can be used directly in an `<iframe>`, or passed to a PDF viewer library (like PDF.js or WebViewer) to render the file smoothly across different origins.
