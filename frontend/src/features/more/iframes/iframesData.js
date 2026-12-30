// Implementation assumptions: original iframe source URLs, dimensions, and embedded content
// were not verified, so safe sandboxed local placeholder documents (srcDoc) are used instead of
// loading arbitrary external websites.
function buildPlaceholderSrcDoc(heading, description) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <style>
      body {
        margin: 0;
        padding: 1.25rem;
        font-family: 'Segoe UI', system-ui, sans-serif;
        background-color: #f8f9fa;
        color: #212529;
      }
      h1 {
        margin: 0 0 0.5rem;
        font-size: 1.15rem;
        color: #367fa9;
      }
      p {
        margin: 0;
        font-size: 0.95rem;
        line-height: 1.45;
      }
    </style>
  </head>
  <body>
    <h1>${heading}</h1>
    <p>${description}</p>
  </body>
</html>`;
}

export const IFRAME_ITEMS = [
  {
    id: 'frame-one',
    title: 'Frame One',
    srcDoc: buildPlaceholderSrcDoc(
      'Frame One (Placeholder)',
      'Safe local placeholder content. The original Frame One source URL and dimensions were not verified.',
    ),
  },
  {
    id: 'frame-two',
    title: 'Frame Two',
    srcDoc: buildPlaceholderSrcDoc(
      'Frame Two (Placeholder)',
      'Safe local placeholder content. The original Frame Two source URL and dimensions were not verified.',
    ),
  },
  {
    id: 'frame-three',
    title: 'Frame Three',
    srcDoc: buildPlaceholderSrcDoc(
      'Frame Three (Placeholder)',
      'Safe local placeholder content. The original Frame Three source URL and dimensions were not verified.',
    ),
  },
];

export const IFRAME_FALLBACK_TEXT = 'Your browser does not support iframes.';

