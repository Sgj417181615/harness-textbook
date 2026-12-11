/*
 * book.js —— 《Agent Harness 原理与工程》站点交互
 *
 * 功能：深浅色主题（localStorage 记忆）、阅读进度条、左侧目录抽屉、
 *       右侧本页目录滚动高亮、代码复制、外链新窗口、搜索浮层（Ctrl+K 或 /）。
 * 约束：无第三方依赖，仅使用 DOM API；对 .demo 等章节内联脚本不做任何干预。
 */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var THEME_KEY = 'harness-textbook-theme';
  var MOBILE_QUERY = window.matchMedia ? window.matchMedia('(max-width: 900px)') : null;

  /* ---------------- 通用工具 ---------------- */

  function qs(sel, ctx) {
    return (ctx || doc).querySelector(sel);
  }

  function qsa(sel, ctx) {
    return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel));
  }

  function on(el, ev, fn, opts) {
    if (el) el.addEventListener(ev, fn, opts || false);
  }

  function closest(el, sel) {
    while (el && el !== doc) {
      if (el.matches && el.matches(sel)) return el;
      el = el.parentElement;
    }
    return null;
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeAttr(s) {
    return escapeHtml(s).replace(/'/g, '&#39;');
  }

  function truncate(s, n) {
    var text = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
    return text.length > n ? text.slice(0, n) + '…' : text;
  }

  function normalize(s) {
    return String(s == null ? '' : s).toLowerCase();
  }

  /* ---------------- 主题 ---------------- */

  function applyTheme(theme) {
    var next = theme === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    qsa('link[data-hljs-theme]').forEach(function (link) {
      link.disabled = link.getAttribute('data-hljs-theme') !== next;
    });
    var btn = qs('[data-theme-toggle]');
    if (btn) {
      var label = next === 'dark' ? '切换为浅色主题' : '切换为深色主题';
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
    }
  }

  function storedTheme() {
    try {
      var value = window.localStorage.getItem(THEME_KEY);
      if (value === 'dark' || value === 'light') return value;
    } catch (err) { /* 隐私模式等场景忽略 */ }
    return null;
  }

  function initTheme() {
    var initial = storedTheme() || root.getAttribute('data-theme');
    if (initial !== 'dark' && initial !== 'light') {
      initial = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    applyTheme(initial);

    on(qs('[data-theme-toggle]'), 'click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { window.localStorage.setItem(THEME_KEY, next); } catch (err) { /* ignore */ }
    });

    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function (event) {
        if (storedTheme()) return;
        applyTheme(event.matches ? 'dark' : 'light');
      };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  /* ---------------- 阅读进度条 ---------------- */

  function initProgress() {
    var bar = qs('[data-reading-progress]');
    if (!bar) return;
    var ticking = false;

    function update() {
      ticking = false;
      var el = doc.scrollingElement || root;
      var max = el.scrollHeight - el.clientHeight;
      var pct = max > 0 ? (el.scrollTop / max) * 100 : 0;
      pct = Math.min(100, Math.max(0, pct));
      bar.style.width = pct.toFixed(2) + '%';
    }

    function request() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    on(window, 'scroll', request, { passive: true });
    on(window, 'resize', request);
    update();
  }

  /* ---------------- 移动端目录抽屉 ---------------- */

  function initSidebar() {
    var sidebar = doc.getElementById('sidebar');
    var overlay = qs('[data-sidebar-overlay]');
    var toggle = qs('[data-nav-toggle]');
    if (!sidebar || !toggle) return;
    var open = false;

    function setOpen(next) {
      open = next;
      sidebar.classList.toggle('is-open', next);
      if (overlay) overlay.classList.toggle('is-open', next);
      doc.body.classList.toggle('nav-open', next);
      toggle.setAttribute('aria-expanded', next ? 'true' : 'false');
      toggle.setAttribute('aria-label', next ? '关闭课程目录' : '打开课程目录');
    }

    on(toggle, 'click', function () { setOpen(!open); });
    on(overlay, 'click', function () { setOpen(false); });
    qsa('a', sidebar).forEach(function (link) {
      on(link, 'click', function () {
        if (MOBILE_QUERY && MOBILE_QUERY.matches) setOpen(false);
      });
    });
    on(doc, 'keydown', function (event) {
      if (event.key === 'Escape' && open) setOpen(false);
    });
    on(window, 'resize', function () {
      if (open && MOBILE_QUERY && !MOBILE_QUERY.matches) setOpen(false);
    });
  }

  /* ---------------- 右侧本页目录滚动高亮 ---------------- */

  function initTocHighlight() {
    var links = qsa('.page-toc-link');
    if (!links.length) return;
    var entries = [];
    links.forEach(function (link) {
      var href = link.getAttribute('href') || '';
      if (href.charAt(0) !== '#') return;
      var id = href.slice(1);
      var target = doc.getElementById(id);
      if (target) entries.push({ link: link, target: target });
    });
    if (!entries.length) return;
    var ticking = false;

    function update() {
      ticking = false;
      var offset = 110;
      var current = null;
      for (var i = 0; i < entries.length; i += 1) {
        var top = entries[i].target.getBoundingClientRect().top;
        if (top <= offset) current = entries[i].link;
        else break;
      }
      if (!current && entries.length) current = entries[0].link;
      links.forEach(function (link) { link.classList.remove('is-active'); });
      if (current) current.classList.add('is-active');
    }

    function request() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    on(window, 'scroll', request, { passive: true });
    on(window, 'resize', request);
    update();
  }

  /* ---------------- 代码复制 ---------------- */

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var area = doc.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.top = '-1000px';
        area.style.opacity = '0';
        doc.body.appendChild(area);
        area.select();
        var ok = doc.execCommand('copy');
        doc.body.removeChild(area);
        if (ok) resolve();
        else reject(new Error('execCommand copy failed'));
      } catch (err) {
        reject(err);
      }
    });
  }

  function flashButton(button, text) {
    var original = button.getAttribute('data-label') || button.textContent;
    button.setAttribute('data-label', original);
    button.textContent = text;
    button.classList.add('is-copied');
    window.setTimeout(function () {
      button.textContent = original;
      button.classList.remove('is-copied');
    }, 1500);
  }

  function initCopy() {
    qsa('[data-copy]').forEach(function (button) {
      on(button, 'click', function () {
        var block = closest(button, '.code-block');
        var code = block ? qs('pre code', block) : null;
        if (!code) return;
        copyText(code.textContent || '').then(function () {
          flashButton(button, '已复制');
        }).catch(function () {
          flashButton(button, '复制失败');
        });
      });
    });
  }

  /* ---------------- 外链新窗口 ---------------- */

  function initExternalLinks() {
    qsa('a[href]').forEach(function (link) {
      var href = link.getAttribute('href') || '';
      if (!/^(https?:)?\/\//i.test(href)) return;
      if (!link.hasAttribute('target')) {
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
      }
    });
  }

  /* ---------------- 未预先高亮的代码兜底 ---------------- */

  function initHighlightFallback() {
    if (!window.hljs) return;
    qsa('pre code').forEach(function (code) {
      if (code.classList.contains('hljs')) return;
      var match = /(?:^|\s)language-([a-z0-9+#-]+)/i.exec(code.className || '');
      if (!match) return;
      var lang = match[1].toLowerCase();
      if (!window.hljs.getLanguage || !window.hljs.getLanguage(lang)) return;
      try { window.hljs.highlightElement(code); } catch (err) { /* 忽略单块失败 */ }
    });
  }

  /* ---------------- 搜索浮层 ---------------- */

  function initSearch() {
    var trigger = qs('[data-search-open]');
    if (!trigger) return;

    var overlay = null;
    var input = null;
    var resultsEl = null;
    var statusEl = null;
    var index = null;
    var loadPromise = null;
    var results = [];
    var activeIndex = -1;
    var lastFocus = null;

    function buildOverlay() {
      overlay = doc.createElement('div');
      overlay.className = 'search-overlay';
      overlay.setAttribute('data-search-overlay', '');
      overlay.innerHTML = [
        '<div class="search-panel" role="dialog" aria-modal="true" aria-label="搜索全书">',
        '  <div class="search-panel-head">',
        '    <svg class="icon" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="8.6" cy="8.6" r="5.2"/><path d="M12.6 12.6 17 17"/></svg>',
        '    <input class="search-input" type="search" placeholder="搜索章节、小节、正文…" aria-label="搜索全书" autocomplete="off" spellcheck="false">',
        '    <button type="button" class="search-close" data-search-close aria-label="关闭搜索">Esc</button>',
        '  </div>',
        '  <div class="search-results" data-search-results role="listbox" aria-label="搜索结果"></div>',
        '  <p class="search-foot"><span>↑↓ 选择</span><span>Enter 打开</span><span>Esc 关闭</span><span class="search-status" data-search-status></span></p>',
        '</div>'
      ].join('\n');
      doc.body.appendChild(overlay);
      input = qs('.search-input', overlay);
      resultsEl = qs('[data-search-results]', overlay);
      statusEl = qs('[data-search-status]', overlay);
      on(overlay, 'mousedown', function (event) {
        if (event.target === overlay) closeSearch();
      });
      on(qs('[data-search-close]', overlay), 'click', closeSearch);
      on(input, 'input', function () { renderResults(input.value); });
      on(input, 'keydown', onInputKeydown);
      on(overlay, 'keydown', function (event) {
        if (event.key === 'Tab') trapFocus(event);
      });
    }

    function restoreIndexFromSidebar() {
      var fallback = [];
      qsa('.sidebar .toc-item a').forEach(function (link) {
        fallback.push({
          id: '',
          title: (link.textContent || '').replace(/\s+/g, ' ').trim(),
          subtitle: '',
          partTitle: '',
          url: link.getAttribute('href') || '',
          headings: [],
          excerpt: ''
        });
      });
      return fallback;
    }

    function loadIndex() {
      if (index) return Promise.resolve(index);
      if (loadPromise) return loadPromise;
      if (window.HARNESS_BOOK_SEARCH && Array.isArray(window.HARNESS_BOOK_SEARCH.entries)) {
        index = window.HARNESS_BOOK_SEARCH.entries;
        if (statusEl) statusEl.textContent = '本地索引：' + index.length + ' 篇，可检索章节、摘要与小节';
        return Promise.resolve(index);
      }
      loadPromise = fetch('search-index.json', { credentials: 'same-origin' })
        .then(function (response) {
          if (!response.ok) throw new Error('HTTP ' + response.status);
          return response.json();
        })
        .then(function (data) {
          index = data && Array.isArray(data.entries) ? data.entries : [];
          if (statusEl) statusEl.textContent = '共 ' + index.length + ' 章可搜索';
          return index;
        })
        .catch(function () {
          index = restoreIndexFromSidebar();
          if (statusEl) statusEl.textContent = '离线索引：仅章节标题（用 HTTP 服务打开可搜全文）';
          return index;
        });
      return loadPromise;
    }

    function tokenize(query) {
      return normalize(query).split(/\s+/).filter(function (token) { return token.length > 0; });
    }

    function highlightText(text, query) {
      var safe = escapeHtml(text);
      var tokens = tokenize(query);
      if (!tokens.length) return safe;
      var pattern = tokens.map(function (token) {
        return token.replace(/[.*+?^()|[\]\\]/g, '\\$&');
      }).join('|');
      if (!pattern) return safe;
      try {
        return safe.replace(new RegExp('(' + pattern + ')', 'gi'), '<mark>$1</mark>');
      } catch (err) {
        return safe;
      }
    }

    function searchIndex(query) {
      var tokens = tokenize(query);
      if (!tokens.length) return [];
      var found = [];
      index.forEach(function (entry) {
        var title = normalize(entry.title);
        var part = normalize(entry.partTitle);
        var headings = (entry.headings || []).map(function (heading) { return normalize(heading.text); });
        var excerpt = normalize(entry.excerpt);
        var score = 0;
        var allMatch = true;
        var matchedHeading = null;
        tokens.forEach(function (token) {
          var tokenScore = 0;
          if (title.indexOf(token) >= 0) tokenScore += 100;
          if (part.indexOf(token) >= 0) tokenScore += 20;
          for (var i = 0; i < headings.length; i += 1) {
            if (headings[i].indexOf(token) >= 0) {
              tokenScore += 40;
              if (!matchedHeading) matchedHeading = entry.headings[i];
              break;
            }
          }
          if (excerpt.indexOf(token) >= 0) tokenScore += 10;
          if (tokenScore === 0) allMatch = false;
          score += tokenScore;
        });
        if (!allMatch) return;
        found.push({ entry: entry, score: score, heading: matchedHeading });
      });
      found.sort(function (a, b) { return b.score - a.score; });
      return found.slice(0, 12);
    }

    function resultUrl(entry, heading) {
      var base = entry.url || 'index.html';
      if (heading && heading.id) return base + '#' + heading.id;
      return base;
    }

    function resultKicker(entry) {
      var bits = [];
      if (entry.kind === 'chapter' && entry.num) bits.push('第 ' + entry.num + ' 章');
      else if (entry.kind === 'appendix') bits.push('附录');
      if (entry.partTitle && !(entry.kind === 'appendix' && entry.partTitle.indexOf('附录') >= 0)) {
        bits.push(entry.partTitle);
      }
      return bits.join(' · ');
    }

    function renderResults(query) {
      var raw = String(query || '').trim();
      if (!index) {
        results = [];
        activeIndex = -1;
        resultsEl.innerHTML = '<p class="search-empty">正在加载搜索索引…</p>';
        return;
      }
      if (!raw) {
        results = [];
        activeIndex = -1;
        resultsEl.innerHTML = '<p class="search-empty">输入关键词搜索全书：支持章节标题、小节名与正文片段。↑↓ 选择，Enter 打开。</p>';
        return;
      }
      results = searchIndex(raw);
      activeIndex = results.length ? 0 : -1;
      if (!results.length) {
        resultsEl.innerHTML = '<p class="search-empty">没有找到匹配内容，试试更短的关键词。</p>';
        return;
      }
      resultsEl.innerHTML = results.map(function (item, i) {
        var entry = item.entry;
        var kicker = resultKicker(entry);
        var contextSource = item.heading ? ('§ ' + item.heading.text) : (entry.excerpt || entry.subtitle || '');
        var context = contextSource ? highlightText(truncate(contextSource, 120), raw) : '';
        return '<a class="search-result' + (i === 0 ? ' is-active' : '') + '" href="' + escapeAttr(resultUrl(entry, item.heading)) + '" role="option" aria-selected="' + (i === 0 ? 'true' : 'false') + '">'
          + (kicker ? '<span class="search-result-kicker">' + escapeHtml(kicker) + '</span>' : '')
          + '<span class="search-result-title">' + highlightText(entry.title || '', raw) + '</span>'
          + (context ? '<span class="search-result-context">' + context + '</span>' : '')
          + '</a>';
      }).join('');
    }

    function setActive(nextIndex) {
      var items = qsa('.search-result', resultsEl);
      if (!items.length) return;
      var target = nextIndex;
      if (target < 0) target = items.length - 1;
      if (target >= items.length) target = 0;
      items.forEach(function (item, i) {
        item.classList.toggle('is-active', i === target);
        item.setAttribute('aria-selected', i === target ? 'true' : 'false');
      });
      activeIndex = target;
      items[target].scrollIntoView({ block: 'nearest' });
    }

    function onInputKeydown(event) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActive(activeIndex + 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActive(activeIndex - 1);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        var active = qs('.search-result.is-active', resultsEl);
        if (active) window.location.href = active.getAttribute('href');
      }
    }

    function trapFocus(event) {
      var focusables = qsa('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])', overlay)
        .filter(function (el) { return el.offsetParent !== null; });
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (event.shiftKey && doc.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && doc.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    function openSearch() {
      if (!overlay) buildOverlay();
      lastFocus = doc.activeElement;
      overlay.classList.add('is-open');
      doc.body.classList.add('search-open');
      input.value = '';
      renderResults('');
      loadIndex().then(function () {
        if (overlay.classList.contains('is-open') && input.value === '') renderResults('');
      });
      window.setTimeout(function () { input.focus(); }, 0);
    }

    function closeSearch() {
      if (!overlay) return;
      overlay.classList.remove('is-open');
      doc.body.classList.remove('search-open');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
      lastFocus = null;
    }

    function isTypingTarget(target) {
      if (!target) return false;
      var tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
    }

    on(trigger, 'click', openSearch);

    on(doc, 'keydown', function (event) {
      var mod = event.metaKey || event.ctrlKey;
      if (mod && (event.key === 'k' || event.key === 'K')) {
        event.preventDefault();
        if (overlay && overlay.classList.contains('is-open')) closeSearch();
        else openSearch();
        return;
      }
      if (event.key === '/' && !isTypingTarget(event.target)) {
        event.preventDefault();
        if (overlay && overlay.classList.contains('is-open')) closeSearch();
        else openSearch();
        return;
      }
      if (event.key === 'Escape' && overlay && overlay.classList.contains('is-open')) {
        closeSearch();
      }
    });
  }

  /* ---------------- 启动 ---------------- */

  function init() {
    initTheme();
    initProgress();
    initSidebar();
    initTocHighlight();
    initCopy();
    initExternalLinks();
    initHighlightFallback();
    initSearch();
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
