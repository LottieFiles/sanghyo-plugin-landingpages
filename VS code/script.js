// LottieFiles for VS Code — landing prototype scripts
// Three responsibilities:
//   1. FAQ accordion: keep only one item open at a time
//   2. Integrate mock: framework selector + syntax highlight + clipboard
//   3. Generic [data-copy-*] buttons: write to clipboard with feedback

(function () {
  'use strict';

  // =====================================================
  // FAQ — single-open accordion
  // =====================================================
  const faqItems = document.querySelectorAll('.faq-list details');
  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (item.open) {
        faqItems.forEach((other) => {
          if (other !== item) other.open = false;
        });
      }
    });
  });

  // =====================================================
  // Integrate mock — framework snippets
  // =====================================================
  // Real snippet shapes from the @lottiefiles/dotlottie-* family so the
  // mock teaches the actual integration patterns, not lorem-ipsum code.
  const SNIPPETS = {
    react: `import { DotLottieReact } from '@lottiefiles/dotlottie-react';

export function Animation() {
  return (
    <DotLottieReact
      src="https://lottie.host/4b5e9c2a/animation.lottie"
      autoplay
      loop
    />
  );
}`,
    vue: `<script setup>
import { DotLottieVue } from '@lottiefiles/dotlottie-vue';
</script>

<template>
  <DotLottieVue
    src="https://lottie.host/4b5e9c2a/animation.lottie"
    autoplay
    loop
  />
</template>`,
    angular: `import { Component } from '@angular/core';
import { DotLottieAngular } from '@lottiefiles/dotlottie-angular';

@Component({
  selector: 'app-animation',
  imports: [DotLottieAngular],
  template: \`
    <dotlottie-angular
      src="https://lottie.host/4b5e9c2a/animation.lottie"
      autoplay
      loop>
    </dotlottie-angular>
  \`,
})
export class AnimationComponent {}`,
    svelte: `<script>
  import { DotLottieSvelte } from '@lottiefiles/dotlottie-svelte';
</script>

<DotLottieSvelte
  src="https://lottie.host/4b5e9c2a/animation.lottie"
  autoplay
  loop
/>`,
    js: `import { DotLottie } from '@lottiefiles/dotlottie-web';

new DotLottie({
  canvas: document.querySelector('#canvas'),
  src: 'https://lottie.host/4b5e9c2a/animation.lottie',
  autoplay: true,
  loop: true,
});`,
  };

  // Single-pass regex tokenizer — visual highlight only, not a real
  // parser. Order in the alternation matters: longer / context-sensitive
  // patterns come first so they aren't swallowed by greedier groups.
  function highlight(code) {
    const escaped = code
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    return escaped.replace(
      /(\/\/[^\n]*)|(\/\*[\s\S]*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(@[A-Za-z_][\w]*)|\b(import|from|export|default|const|let|var|function|class|new|return|if|else|async|await|true|false|null|undefined|this|extends|setup|template)\b|\b([A-Z][A-Za-z0-9_]*)\b|\b([a-z][\w-]*)(?==)/g,
      (m, lineCmt, blockCmt, str, dec, kw, cls, attr) => {
        if (lineCmt)  return `<span class="tk-cmt">${lineCmt}</span>`;
        if (blockCmt) return `<span class="tk-cmt">${blockCmt}</span>`;
        if (str)      return `<span class="tk-str">${str}</span>`;
        if (dec)      return `<span class="tk-fn">${dec}</span>`;
        if (kw)       return `<span class="tk-kw">${kw}</span>`;
        if (cls)      return `<span class="tk-cls">${cls}</span>`;
        if (attr)     return `<span class="tk-attr">${attr}</span>`;
        return m;
      }
    );
  }

  const codeEl = document.getElementById('im-code');
  const fwButtons = document.querySelectorAll('.im-fw');
  let currentFramework = 'react';

  function renderSnippet(fw) {
    if (!codeEl || !SNIPPETS[fw]) return;
    currentFramework = fw;
    codeEl.innerHTML = highlight(SNIPPETS[fw]);
  }

  fwButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      fwButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      renderSnippet(btn.dataset.fw);
    });
  });

  // Initial render
  if (codeEl) renderSnippet('react');

  // =====================================================
  // Format tabs — toggle dotLottie ↔ Lottie JSON
  // Visual toggle + swap the asset link extension so the
  // mock reflects which file format the user picked.
  // =====================================================
  const formatTabs = document.querySelectorAll('.ip-format-tabs button');
  const cdnText = document.getElementById('im-cdn');
  const CDN_BASE = 'https://lottie.host/4b5e9c2a-3f1d-42a8-b6f1-8d2e1a4c7b9e/animation';
  formatTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      formatTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      if (cdnText) {
        const isJson = tab.textContent.trim().toLowerCase().includes('json');
        cdnText.textContent = CDN_BASE + (isJson ? '.json' : '.lottie');
      }
    });
  });

  // =====================================================
  // Clipboard — actual writeText with fallback + feedback
  // =====================================================
  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) { /* fall through to legacy fallback */ }
    }
    // Fallback for file:// or older browsers
    const t = document.createElement('textarea');
    t.value = text;
    t.setAttribute('readonly', '');
    t.style.position = 'fixed';
    t.style.left = '-9999px';
    document.body.appendChild(t);
    t.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(t);
    return ok;
  }

  function flashCopied(btn) {
    btn.classList.add('is-copied');
    const label = btn.querySelector('.im-copy-label');
    const originalLabel = label ? label.textContent : null;
    if (label) label.textContent = 'Copied';
    setTimeout(() => {
      btn.classList.remove('is-copied');
      if (label && originalLabel) label.textContent = originalLabel;
    }, 1600);
  }

  // CDN URL copy — pulls the displayed URL so the user gets exactly what they see.
  const cdnBtn  = document.querySelector('[data-copy-cdn]');
  const cdnEl   = document.getElementById('im-cdn');
  cdnBtn?.addEventListener('click', async () => {
    const text = (cdnEl?.textContent || '').trim();
    if (await copyToClipboard(text)) flashCopied(cdnBtn);
  });

  // Snippet copy — pulls the active framework's raw code.
  const codeBtn = document.querySelector('[data-copy-code]');
  codeBtn?.addEventListener('click', async () => {
    const text = SNIPPETS[currentFramework];
    if (await copyToClipboard(text)) flashCopied(codeBtn);
  });
})();
