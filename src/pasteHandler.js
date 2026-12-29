(function () {
  if (window.pasteMarkdownFormattedLoaded) return;
  window.pasteMarkdownFormattedLoaded = true;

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

  function isInsideCode() {
    const selection = document.getSelection();
    const node = selection && selection.anchorNode;
    if (!node) return false;
    const element = node.nodeType === 1 ? node : node.parentElement;
    return !!(element && element.closest('pre, code, .joplin-editable'));
  }

  document.addEventListener('keydown', function (event) {
    if (event.key && event.key.toLowerCase() === 'v') {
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
    const hasHtml = !!event.clipboardData.getData('text/html');
    if (!text) return;
    if (!isCallout(text) && (hasHtml || !isMarkdown(text))) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    webviewApi.postMessage('pasteMarkdownFormatted', {
      type: 'paste',
      text: text,
    });
  }, true);
})();