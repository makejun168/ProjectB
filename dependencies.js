// Classic scripts keep the portfolio usable when opened directly from disk.
const scriptRequests = new Map();

function loadScript(src) {
  if (!scriptRequests.has(src)) {
    const request = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = () => {
        scriptRequests.delete(src);
        script.remove();
        reject(new Error('资源加载失败 ' + src));
      };
      document.head.append(script);
    });
    scriptRequests.set(src, request);
  }
  return scriptRequests.get(src);
}
