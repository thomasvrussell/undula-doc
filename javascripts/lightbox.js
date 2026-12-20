/* In-page modal lightbox for documentation figures and tutorial previews. */
(() => {
  const IMAGE_LINK_RE = /\.(?:png|jpe?g|webp|svg)(?:[?#].*)?$/i;
  let dialog = null;
  let stageImg = null;
  let captionEl = null;
  let openLink = null;

  function ensureDialog() {
    if (dialog) return dialog;
    dialog = document.createElement("dialog");
    dialog.className = "undula-lightbox";
    dialog.setAttribute("aria-label", "Figure preview");
    dialog.innerHTML = `
      <div class="undula-lightbox__bar">
        <span class="undula-lightbox__caption"></span>
        <div class="undula-lightbox__actions">
          <a class="undula-lightbox__open" target="_blank" rel="noopener">
            <span>Open in new tab</span>
            <svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path d="M4 16 16 4M5 4h11v11"/>
            </svg>
          </a>
          <button type="button" class="undula-lightbox__close" aria-label="Close figure preview">&times; Close</button>
        </div>
      </div>
      <div class="undula-lightbox__stage" title="Click anywhere or press Esc to close">
        <img class="undula-lightbox__img" alt="">
      </div>
    `;
    document.body.appendChild(dialog);
    stageImg = dialog.querySelector(".undula-lightbox__img");
    captionEl = dialog.querySelector(".undula-lightbox__caption");
    openLink = dialog.querySelector(".undula-lightbox__open");

    dialog.querySelector(".undula-lightbox__close").addEventListener("click", () => {
      dialog.close();
    });

    dialog.addEventListener("click", (ev) => {
      if (ev.target.closest(".undula-lightbox__open")) return;
      if (ev.target.closest(".undula-lightbox__bar") && !ev.target.closest(".undula-lightbox__close")) return;
      dialog.close();
    });

    dialog.addEventListener("close", () => {
      document.documentElement.classList.remove("undula-lightbox-open");
      stageImg.removeAttribute("src");
    });

    return dialog;
  }

  document.addEventListener("click", (ev) => {
    if (ev.defaultPrevented || ev.button !== 0) return;
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    const link = ev.target.closest(".md-content a[href]");
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
    const rawHref = link.getAttribute("href") || "";
    if (!IMAGE_LINK_RE.test(rawHref)) return;

    let resolved;
    try {
      resolved = new URL(link.href, window.location.href);
    } catch {
      return;
    }
    if (resolved.origin !== window.location.origin) return;

    ev.preventDefault();
    const modal = ensureDialog();
    const thumb = link.querySelector("img");
    const label = (thumb && thumb.getAttribute("alt")) || link.textContent.trim() || "Figure preview";
    captionEl.textContent = label;
    stageImg.alt = label;
    stageImg.src = resolved.href;
    openLink.href = resolved.href;
    document.documentElement.classList.add("undula-lightbox-open");
    if (!modal.open) modal.showModal();
  });
})();
