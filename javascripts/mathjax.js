window.MathJax = {
  tex: {
    inlineMath: [["\\(", "\\)"]],
    displayMath: [["\\[", "\\]"]],
    processEscapes: true,
    processEnvironments: true
  },
  options: {
    ignoreHtmlClass: ".*|",
    processHtmlClass: "arithmatex"
  }
};

let firstLoad = true;
document$.subscribe(() => {
  // MathJax runs its own initial typeset (including extension autoloads such as
  // \boldsymbol); re-running synchronously on the first emission interrupts it.
  if (firstLoad) {
    firstLoad = false;
    return;
  }
  if (!window.MathJax || !window.MathJax.startup || !window.MathJax.startup.output) return;
  MathJax.startup.promise.then(() => {
    MathJax.startup.output.clearCache();
    MathJax.typesetClear();
    MathJax.texReset();
    return MathJax.typesetPromise();
  });
});
