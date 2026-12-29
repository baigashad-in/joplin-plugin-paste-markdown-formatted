(function () {
  if (window.pasteMarkdownFormattedLoaded) return;
  window.pasteMarkdownFormattedLoaded = true;

  const FORMATTING_TAGS =
    'b, strong, i, em, u, s, del, mark, a, code, pre, blockquote, ' +
    'h1, h2, h3, h4, h5, h6, ul, ol, table, img';

  let plainPaste = false;

  function isCallout(text) {
    return /^\s{0,3}>\s*\[![a-z]+\]/im.test(text);
  }

  function isMarkdown(text) {
    return [
      /^\s{0,3}>\s/m,
      /^#{1,6}\s+\S/m,
      /^\s*[-*+]\s+\S/m,
      /^```/m,
      /^\|.+\|\s*$/m,
      /\*\*[^*\n]+\*\*/,
      /\[[^\]\n]+\]\([^)\n]+\)/,
    ].some(function (rule) { return rule.test(text); });
  }

  function hasRealFormatting(html) {
    if (!html) return false;
    const page = new DOMParser().parseFromString(html, 'text/html');
    return !!page.body.querySelector(FORMATTING_TAGS);
  }

  function isFromVsCode(clipboardData) {
    return Array.from(clipboardData.types).includes('vscode-editor-data');
  }

  function isInsideCode() {
    const selection = document.getSelection();
    const node = selection && selection.anchorNode;
    if (!node) return false;
    const element = node.nodeType === 1 ? node : node.parentElement;
    return !!(element && element.closest('pre, code, .joplin-editable'));
  }

  function shouldConvert(clipboardData, text) {
    if (isCallout(text)) return true;
    if (!isMarkdown(text)) return false;
    if (isFromVsCode(clipboardData)) return false;
    return !hasRealFormatting(clipboardData.getData('text/html'));
  }

  document.addEventListener('keydown', function (event) {
    if (
      event.key &&
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === 'v'
    ) {
      plainPaste = event.shiftKey;
    }
  }, true);

  document.addEventListener('paste', function (event) {
    const usePlainPaste = plainPaste;
    plainPaste = false;

    if (usePlainPaste || !event.clipboardData) return;
    if (!document.body || !document.body.isContentEditable) return;
    if (event.clipboardData.files.length || isInsideCode()) return;

    const text = event.clipboardData.getData('text/plain');
    if (!text || !shouldConvert(event.clipboardData, text)) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    webviewApi.postMessage('pasteMarkdownFormatted', {
      type: 'paste',
      text: text,
    });
  }, true);
})();