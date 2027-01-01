import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { openUrl } from '@tauri-apps/plugin-opener';
import './styles/main.css';
import { chapters, getChapter, searchChapters } from './content/index.js';

const STORAGE_KEY = 'rust-beginner-handbook:v1';

const $ = (id) => document.getElementById(id);

const dom = {
  app: document.querySelector('.app'),
  sidebar: $('sidebar'),
  chapterNav: $('chapterNav'),
  searchInput: $('searchInput'),
  searchPanel: $('searchPanel'),
  searchResults: $('searchResults'),
  searchPanelTitle: $('searchPanelTitle'),
  allChaptersBtn: $('allChaptersBtn'),
  favoriteChaptersBtn: $('favoriteChaptersBtn'),
  chapterCount: $('chapterCount'),
  completionCount: $('completionCount'),
  continueCard: $('continueCard'),
  continueTitle: $('continueTitle'),
  continueMeta: $('continueMeta'),
  continueProgressBar: $('continueProgressBar'),
  toggleSidebarBtn: $('toggleSidebarBtn'),
  breadcrumb: $('breadcrumb'),
  completeCurrentBtn: $('completeCurrentBtn'),
  favoriteCurrentBtn: $('favoriteCurrentBtn'),
  settingsBtn: $('settingsBtn'),
  settingsPopover: $('settingsPopover'),
  fontSizeRange: $('fontSizeRange'),
  fontSizeValue: $('fontSizeValue'),
  lineHeightRange: $('lineHeightRange'),
  lineHeightValue: $('lineHeightValue'),
  contentWidthRange: $('contentWidthRange'),
  contentWidthValue: $('contentWidthValue'),
  resetSettingsBtn: $('resetSettingsBtn'),
  themeToggleBtn: $('themeToggleBtn'),
  contentScroll: $('contentScroll'),
  content: $('content'),
  readingProgressBar: $('readingProgressBar'),
  outlinePanel: $('outlinePanel'),
  outlineScroll: $('outlineScroll'),
  outlineNav: $('outlineNav'),
  prevBtn: $('prevChapterBtn'),
  nextBtn: $('nextChapterBtn'),
  prevTitle: $('prevChapterTitle'),
  nextTitle: $('nextChapterTitle'),
};

const defaultSettings = {
  fontSize: 16,
  lineHeight: 1.82,
  contentWidth: 820,
};

const defaultState = {
  currentId: chapters[0]?.id || null,
  favorites: [],
  progress: {},
  favOnly: false,
  theme: window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  settings: { ...defaultSettings },
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultState };

    const parsed = JSON.parse(raw);
    return {
      ...defaultState,
      ...parsed,
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
      favOnly: Boolean(parsed.favOnly),
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      settings: {
        ...defaultSettings,
        ...(parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {}),
      },
    };
  } catch {
    return { ...defaultState };
  }
}

let state = loadState();
let activeOutlineKey = '';
let progressSaveTimer = null;

marked.setOptions({
  gfm: true,
  breaks: false,
});

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // WebView 存储不可用时不影响当前阅读。
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function highlightHtml(text, query) {
  const safe = escapeHtml(text);
  const terms = query
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((term) => escapeRegExp(term));

  if (!terms.length) return safe;

  const pattern = new RegExp(`(${terms.join('|')})`, 'gi');
  return safe.replace(pattern, (match) => `<mark>${match}</mark>`);
}

function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
  dom.themeToggleBtn.textContent = state.theme === 'dark' ? '☀️' : '🌙';
}

function clampNumber(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function applySettings() {
  state.settings.fontSize = clampNumber(state.settings.fontSize, 14, 22, defaultSettings.fontSize);
  state.settings.lineHeight = clampNumber(
    state.settings.lineHeight,
    1.5,
    2.2,
    defaultSettings.lineHeight,
  );
  state.settings.contentWidth = clampNumber(
    state.settings.contentWidth,
    680,
    1000,
    defaultSettings.contentWidth,
  );

  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--reader-font-size', `${state.settings.fontSize}px`);
  rootStyle.setProperty('--reader-line-height', state.settings.lineHeight);
  rootStyle.setProperty('--reader-width', `${state.settings.contentWidth}px`);

  dom.fontSizeRange.value = state.settings.fontSize;
  dom.lineHeightRange.value = state.settings.lineHeight;
  dom.contentWidthRange.value = state.settings.contentWidth;
  dom.fontSizeValue.textContent = `${state.settings.fontSize}px`;
  dom.lineHeightValue.textContent = Number(state.settings.lineHeight).toFixed(2);
  dom.contentWidthValue.textContent = `${state.settings.contentWidth}px`;
}

function isChapterCompleted(id) {
  return Boolean(state.progress[id]?.completed);
}

function getCompletedCount() {
  return chapters.filter((chapter) => isChapterCompleted(chapter.id)).length;
}

function updateCompletionCount() {
  dom.chapterCount.textContent = `${chapters.length} 章`;
  dom.completionCount.textContent = `${getCompletedCount()}/${chapters.length} 已读完`;
}

function renderChapterNav() {
  const savedNavScrollTop = dom.chapterNav.scrollTop;
  dom.chapterNav.innerHTML = '';

  const visibleChapters = state.favOnly
    ? chapters.filter((chapter) => state.favorites.includes(chapter.id))
    : chapters;

  if (!visibleChapters.length) {
    const empty = document.createElement('div');
    empty.className = 'search-empty';
    empty.textContent = state.favOnly
      ? '还没有收藏章节。点击正文右上角“收藏本章”即可加入。'
      : '暂无章节。';
    dom.chapterNav.appendChild(empty);
    return;
  }

  const groups = new Map();
  for (const chapter of visibleChapters) {
    if (!groups.has(chapter.group)) groups.set(chapter.group, []);
    groups.get(chapter.group).push(chapter);
  }

  for (const [groupName, groupChapters] of groups) {
    const title = document.createElement('div');
    title.className = 'chapter-group-title';
    title.textContent = groupName;
    dom.chapterNav.appendChild(title);

    for (const chapter of groupChapters) {
      const completed = isChapterCompleted(chapter.id);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chapter-item';
      button.classList.toggle('is-completed', completed);
      button.dataset.chapterId = chapter.id;
      button.title = completed ? `${chapter.title}（已读完）` : chapter.title;

      const index = document.createElement('span');
      index.className = 'chapter-index';
      index.textContent = completed ? '✓' : String(chapter.order).padStart(2, '0');

      const name = document.createElement('span');
      name.className = 'chapter-title';
      name.textContent = chapter.title;

      button.append(index, name);

      if (state.favorites.includes(chapter.id)) {
        const star = document.createElement('span');
        star.className = 'fav-dot';
        star.textContent = '★';
        star.setAttribute('aria-label', '已收藏');
        button.appendChild(star);
      }

      button.addEventListener('click', () => selectChapter(chapter.id));
      dom.chapterNav.appendChild(button);
    }
  }

  updateActiveNavItem();
  dom.chapterNav.scrollTop = savedNavScrollTop;
}

function updateActiveNavItem() {
  dom.chapterNav.querySelectorAll('.chapter-item').forEach((item) => {
    const active = item.dataset.chapterId === state.currentId;
    item.classList.toggle('is-active', active);
    if (active) {
      item.setAttribute('aria-current', 'page');
    } else {
      item.removeAttribute('aria-current');
    }
  });
}

function renderSearchResults(query) {
  const results = searchChapters(query);
  dom.searchResults.innerHTML = '';
  dom.searchPanelTitle.textContent = `找到 ${results.length} 个结果`;

  if (!results.length) {
    const empty = document.createElement('div');
    empty.className = 'search-empty';
    empty.textContent = '没有匹配章节，试试“所有权”“枚举”“Cargo”等关键词。';
    dom.searchResults.appendChild(empty);
    return;
  }

  for (const result of results) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'search-result';

    const title = document.createElement('strong');
    title.innerHTML = highlightHtml(`${result.order}. ${result.title}`, query);

    const snippet = document.createElement('p');
    snippet.innerHTML = highlightHtml(result.snippet, query);

    button.append(title, snippet);
    button.addEventListener('click', () => {
      selectChapter(result.id);
      dom.searchInput.value = '';
      dom.searchPanel.hidden = true;
      dom.chapterNav.hidden = false;
      state.query = '';
    });

    dom.searchResults.appendChild(button);
  }
}

function addCopyButtons() {
  dom.content.querySelectorAll('pre').forEach((pre) => {
    if (pre.parentElement?.classList.contains('code-wrap')) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'code-wrap';

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-btn';
    button.textContent = '复制';

    button.addEventListener('click', async () => {
      const code = pre.querySelector('code')?.innerText || pre.innerText;
      const copied = await copyText(code.replace(/\n$/, ''));
      button.textContent = copied ? '已复制' : '复制失败';
      window.setTimeout(() => {
        button.textContent = '复制';
      }, 1400);
    });

    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.append(pre, button);
  });
}

async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 继续使用兼容方案。
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

async function openExternalLink(url) {
  if (!url) return;

  try {
    await openUrl(url);
    return;
  } catch {
    // 非 Tauri 环境（例如纯浏览器调试）回退到浏览器默认行为。
  }

  if (url.startsWith('mailto:')) {
    window.location.href = url;
  } else {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

function renderOutline() {
  activeOutlineKey = '';
  const headings = [...dom.content.querySelectorAll('h2, h3')];
  dom.outlineNav.innerHTML = '';

  if (!headings.length) {
    dom.app.classList.add('outline-collapsed');
    return;
  }

  dom.app.classList.remove('outline-collapsed');

  headings.forEach((heading, index) => {
    heading.id = `heading-${index}`;

    const link = document.createElement('a');
    link.className = `outline-link${heading.tagName === 'H3' ? ' level-3' : ''}`;
    link.textContent = heading.textContent;
    link.href = `#${heading.id}`;

    link.addEventListener('click', (event) => {
      event.preventDefault();
      heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    dom.outlineNav.appendChild(link);
  });

  updateOutlineActive();
}

function ensureOutlineLinkVisible(link) {
  const scroller = dom.outlineScroll;
  if (!scroller || !link) return;

  const scrollerRect = scroller.getBoundingClientRect();
  const linkRect = link.getBoundingClientRect();
  const padding = 12;

  if (linkRect.top < scrollerRect.top + padding) {
    scroller.scrollTop -= scrollerRect.top + padding - linkRect.top;
  } else if (linkRect.bottom > scrollerRect.bottom - padding) {
    scroller.scrollTop += linkRect.bottom - (scrollerRect.bottom - padding);
  }
}

function updateOutlineActive() {
  const links = [...dom.outlineNav.querySelectorAll('.outline-link')];
  const headings = [...dom.content.querySelectorAll('h2, h3')];
  if (!links.length || !headings.length) return;

  const scroller = dom.contentScroll;
  const scrollerRect = scroller.getBoundingClientRect();
  const maxScroll = scroller.scrollHeight - scroller.clientHeight;
  const atBottom = maxScroll > 0 && maxScroll - scroller.scrollTop <= 2;

  let activeIndex = 0;

  if (atBottom) {
    // 滚动到正文最底部时，最后一个标题可能无法进入视口顶部的高亮区，直接高亮最后一项。
    activeIndex = headings.length - 1;
  } else {
    const zoneBottom = scrollerRect.top + scrollerRect.height * 0.28;
    headings.forEach((heading, index) => {
      if (heading.getBoundingClientRect().top <= zoneBottom) {
        activeIndex = index;
      }
    });
  }

  links.forEach((link, index) => {
    link.classList.toggle('is-active', index === activeIndex);
  });

  const activeLink = links[activeIndex];
  const activeKey = activeLink ? activeLink.getAttribute('href') || String(activeIndex) : '';
  if (activeLink && activeKey !== activeOutlineKey) {
    activeOutlineKey = activeKey;
    ensureOutlineLinkVisible(activeLink);
  }
}

function updateFavoriteButton() {
  const id = state.currentId;
  const active = Boolean(id && state.favorites.includes(id));
  dom.favoriteCurrentBtn.classList.toggle('is-favorite', active);
  dom.favoriteCurrentBtn.textContent = active ? '★ 已收藏' : '☆ 收藏本章';
}

function updateCompletionButton() {
  const completed = Boolean(state.currentId && isChapterCompleted(state.currentId));
  dom.completeCurrentBtn.classList.toggle('is-completed', completed);
  dom.completeCurrentBtn.textContent = completed ? '✓ 已读完' : '○ 标记读完';
  dom.completeCurrentBtn.setAttribute('aria-pressed', String(completed));
}

function getChapterDisplayProgress(chapterId, ratio = getScrollRatio()) {
  if (isChapterCompleted(chapterId)) return 1;
  const savedRatio = state.progress[chapterId]?.ratio;
  const effectiveRatio = Number.isFinite(ratio)
    ? ratio
    : Number.isFinite(savedRatio)
      ? savedRatio
      : 0;
  return Math.min(1, Math.max(0, effectiveRatio));
}

function updateContinueCard() {
  const chapter = getChapter(state.currentId);

  if (!chapter) {
    dom.continueCard.hidden = true;
    return;
  }

  dom.continueCard.hidden = false;
  dom.continueTitle.textContent = `${chapter.order}. ${chapter.title}`;

  const ratio = getChapterDisplayProgress(chapter.id);
  const percent = Math.round(ratio * 100);
  dom.continueProgressBar.style.width = `${percent}%`;
  dom.continueMeta.textContent = isChapterCompleted(chapter.id)
    ? '已读完'
    : `继续阅读 · ${percent}%`;
}

function toggleChapterComplete() {
  const id = state.currentId;
  if (!id) return;

  const current = state.progress[id] || {};
  const completed = !isChapterCompleted(id);

  state.progress[id] = {
    ...current,
    ratio: getScrollRatio(),
    updatedAt: Date.now(),
    completed,
    completedAt: completed ? new Date().toISOString() : null,
  };

  saveState();
  updateCompletionButton();
  updateCompletionCount();
  updateContinueCard();
  renderChapterNav();
}

function updatePager() {
  const index = chapters.findIndex((chapter) => chapter.id === state.currentId);
  const previous = index > 0 ? chapters[index - 1] : null;
  const next = index >= 0 && index < chapters.length - 1 ? chapters[index + 1] : null;

  dom.prevBtn.disabled = !previous;
  dom.nextBtn.disabled = !next;
  dom.prevTitle.textContent = previous?.title || '已经是第一章';
  dom.nextTitle.textContent = next?.title || '已经是最后一章';

  dom.prevBtn.onclick = () => previous && selectChapter(previous.id);
  dom.nextBtn.onclick = () => next && selectChapter(next.id);
}

function getScrollRatio() {
  const max = dom.contentScroll.scrollHeight - dom.contentScroll.clientHeight;
  return max > 0 ? dom.contentScroll.scrollTop / max : 0;
}

function updateProgressBar() {
  if (!state.currentId) return;

  const ratio = getChapterDisplayProgress(state.currentId);
  const percent = Math.min(100, Math.max(0, ratio * 100));

  dom.readingProgressBar.style.width = `${percent}%`;
  dom.continueProgressBar.style.width = `${percent}%`;

  if (!isChapterCompleted(state.currentId)) {
    dom.continueMeta.textContent = `继续阅读 · ${Math.round(percent)}%`;
  }
}

function saveCurrentProgress() {
  if (!state.currentId) return;

  const existing = state.progress[state.currentId] || {};
  state.progress[state.currentId] = {
    ...existing,
    ratio: getScrollRatio(),
    updatedAt: Date.now(),
  };
  saveState();
}

function restoreProgress(id) {
  const progress = state.progress[id];
  if (!progress || typeof progress.ratio !== 'number') {
    dom.contentScroll.scrollTop = 0;
    updateProgressBar();
    return;
  }

  // 等待 Markdown、代码块和字体完成布局后再恢复位置。
  requestAnimationFrame(() => {
    window.setTimeout(() => {
      const max = dom.contentScroll.scrollHeight - dom.contentScroll.clientHeight;
      dom.contentScroll.scrollTop = Math.max(0, progress.ratio * max);
      updateProgressBar();
    }, 60);
  });
}

function renderCurrentChapter() {
  const chapter = getChapter(state.currentId);

  if (!chapter) {
    dom.breadcrumb.textContent = '暂无内容';
    dom.content.innerHTML = '<h1>暂无章节</h1><p>请检查 src/content/chapters 目录。</p>';
    dom.outlineNav.innerHTML = '';
    updatePager();
    updateCompletionButton();
    updateContinueCard();
    return;
  }

  dom.breadcrumb.textContent = `${chapter.group} / ${chapter.title}`;
  dom.content.innerHTML = DOMPurify.sanitize(marked.parse(chapter.body), {
    ADD_ATTR: ['target', 'rel'],
  });

  addCopyButtons();
  renderOutline();
  updateFavoriteButton();
  updateCompletionButton();
  updateContinueCard();
  updatePager();
  updateActiveNavItem();
  restoreProgress(chapter.id);
}

function selectChapter(id) {
  if (!getChapter(id) || id === state.currentId) {
    updateActiveNavItem();
    return;
  }

  saveCurrentProgress();
  state.currentId = id;
  saveState();

  dom.contentScroll.scrollTop = 0;
  renderCurrentChapter();

  if (window.innerWidth <= 760) {
    dom.app.classList.add('sidebar-collapsed');
  }
}

function toggleFavorite() {
  const id = state.currentId;
  if (!id) return;

  const index = state.favorites.indexOf(id);
  if (index >= 0) {
    state.favorites.splice(index, 1);
  } else {
    state.favorites.push(id);
  }

  saveState();
  updateFavoriteButton();
  renderChapterNav();
}

function setFavOnly(value) {
  state.favOnly = value;
  saveState();

  dom.allChaptersBtn.classList.toggle('is-active', !value);
  dom.favoriteChaptersBtn.classList.toggle('is-active', value);
  renderChapterNav();
}

function bindEvents() {
  dom.searchInput.addEventListener('input', () => {
    const query = dom.searchInput.value.trim();

    if (query) {
      dom.chapterNav.hidden = true;
      dom.continueCard.hidden = true;
      dom.searchPanel.hidden = false;
      renderSearchResults(query);
    } else {
      dom.chapterNav.hidden = false;
      dom.continueCard.hidden = !getChapter(state.currentId);
      dom.searchPanel.hidden = true;
    }
  });

  dom.allChaptersBtn.addEventListener('click', () => setFavOnly(false));
  dom.favoriteChaptersBtn.addEventListener('click', () => setFavOnly(true));
  dom.favoriteCurrentBtn.addEventListener('click', toggleFavorite);
  dom.completeCurrentBtn.addEventListener('click', toggleChapterComplete);

  dom.continueCard.addEventListener('click', () => {
    if (state.currentId) selectChapter(state.currentId);
  });

  dom.settingsBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    dom.settingsPopover.hidden = !dom.settingsPopover.hidden;
  });

  dom.settingsPopover.addEventListener('click', (event) => {
    event.stopPropagation();
  });

  const onSettingsChange = () => {
    state.settings.fontSize = Number(dom.fontSizeRange.value);
    state.settings.lineHeight = Number(dom.lineHeightRange.value);
    state.settings.contentWidth = Number(dom.contentWidthRange.value);
    applySettings();
    saveState();
  };

  dom.fontSizeRange.addEventListener('input', onSettingsChange);
  dom.lineHeightRange.addEventListener('input', onSettingsChange);
  dom.contentWidthRange.addEventListener('input', onSettingsChange);

  dom.resetSettingsBtn.addEventListener('click', () => {
    state.settings = { ...defaultSettings };
    applySettings();
    saveState();
  });

  document.addEventListener('click', (event) => {
    if (!dom.settingsPopover.hidden && !event.target.closest('.settings-menu')) {
      dom.settingsPopover.hidden = true;
    }
  });

  document.addEventListener('click', (event) => {
    const link = event.target.closest?.('a[data-external]');
    if (!link) return;
    event.preventDefault();
    openExternalLink(link.getAttribute('href'));
  });

  dom.themeToggleBtn.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveState();
  });

  dom.toggleSidebarBtn.addEventListener('click', () => {
    dom.app.classList.toggle('sidebar-collapsed');
  });

  dom.contentScroll.addEventListener('scroll', () => {
    updateOutlineActive();
    updateProgressBar();
    window.clearTimeout(progressSaveTimer);
    progressSaveTimer = window.setTimeout(saveCurrentProgress, 250);
  });

  window.addEventListener('beforeunload', saveCurrentProgress);

  document.addEventListener('keydown', (event) => {
    const isMod = event.ctrlKey || event.metaKey;

    if (isMod && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      dom.searchInput.focus();
      dom.searchInput.select();
    }

    if (event.key === 'Escape') {
      dom.settingsPopover.hidden = true;
    }

    if (event.key === 'Escape' && document.activeElement === dom.searchInput) {
      dom.searchInput.value = '';
      dom.searchInput.dispatchEvent(new Event('input'));
      dom.searchInput.blur();
    }

    const tag = document.activeElement?.tagName;
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable;

    if (!typing && event.altKey && event.key === 'ArrowLeft') {
      dom.prevBtn.click();
    }

    if (!typing && event.altKey && event.key === 'ArrowRight') {
      dom.nextBtn.click();
    }
  });
}

/* 自绘常驻滚动条：不依赖系统原生滚动条（Windows 11 / WebView2 下会自动隐藏） */
function initCustomScrollbars() {
  const scrollers = [dom.chapterNav, dom.searchPanel, dom.contentScroll, dom.outlineScroll].filter(Boolean);
  const scrollbars = [];
  let scheduled = false;

  const scheduleUpdate = () => {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(() => {
      scheduled = false;
      scrollbars.forEach((scrollbar) => scrollbar.update());
    });
  };

  scrollers.forEach((scroller) => {
    const bar = document.createElement('div');
    bar.className = 'custom-scrollbar';
    bar.setAttribute('aria-hidden', 'true');

    const thumb = document.createElement('div');
    thumb.className = 'custom-scrollbar-thumb';
    bar.appendChild(thumb);
    document.body.appendChild(bar);

    let dragging = false;
    let dragStartY = 0;
    let dragStartScroll = 0;
    let savedScrollBehavior = '';

    const measure = () => {
      const style = window.getComputedStyle(scroller);
      if (style.display === 'none' || style.visibility === 'hidden') {
        return null;
      }

      const rect = scroller.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) {
        return null;
      }

      const maxScroll = scroller.scrollHeight - scroller.clientHeight;
      if (maxScroll <= 1) {
        return null;
      }

      const trackHeight = rect.height - 16;
      if (trackHeight < 24) {
        return null;
      }

      const thumbHeight = Math.min(
        trackHeight,
        Math.max(40, trackHeight * (scroller.clientHeight / scroller.scrollHeight))
      );

      return { rect, maxScroll, trackHeight, thumbHeight };
    };

    const update = () => {
      const metrics = measure();
      if (!metrics) {
        bar.classList.remove('is-visible');
        return;
      }

      const { rect, maxScroll, trackHeight, thumbHeight } = metrics;
      const travel = Math.max(1, trackHeight - thumbHeight);
      const ratio = Math.min(1, Math.max(0, scroller.scrollTop / maxScroll));

      bar.style.left = `${rect.right - 14}px`;
      bar.style.top = `${rect.top + 8}px`;
      bar.style.height = `${trackHeight}px`;
      thumb.style.height = `${thumbHeight}px`;
      thumb.style.transform = `translateY(${ratio * travel}px)`;
      bar.classList.add('is-visible');
    };

    const stopDragging = (event) => {
      if (!dragging) return;
      dragging = false;
      bar.classList.remove('is-dragging');
      scroller.style.scrollBehavior = savedScrollBehavior;
      if (event && thumb.hasPointerCapture?.(event.pointerId)) {
        thumb.releasePointerCapture(event.pointerId);
      }
      scheduleUpdate();
    };

    thumb.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      dragging = true;
      dragStartY = event.clientY;
      dragStartScroll = scroller.scrollTop;
      savedScrollBehavior = scroller.style.scrollBehavior;
      scroller.style.scrollBehavior = 'auto';
      bar.classList.add('is-dragging');
      thumb.setPointerCapture?.(event.pointerId);
    });

    thumb.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      const metrics = measure();
      if (!metrics) return;
      const travel = Math.max(1, metrics.trackHeight - metrics.thumbHeight);
      const delta = event.clientY - dragStartY;
      scroller.scrollTop = dragStartScroll + (delta / travel) * metrics.maxScroll;
    });

    thumb.addEventListener('pointerup', stopDragging);
    thumb.addEventListener('pointercancel', stopDragging);

    bar.addEventListener('pointerdown', (event) => {
      if (event.target === thumb) return;
      const metrics = measure();
      if (!metrics) return;
      event.preventDefault();
      const rect = bar.getBoundingClientRect();
      const travel = Math.max(1, metrics.trackHeight - metrics.thumbHeight);
      const target = Math.min(
        travel,
        Math.max(0, event.clientY - rect.top - metrics.thumbHeight / 2)
      );
      scroller.scrollTop = (target / travel) * metrics.maxScroll;
    });

    bar.addEventListener('wheel', (event) => {
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : 1;
      scroller.scrollBy({ top: event.deltaY * unit, behavior: 'instant' });
    }, { passive: false });

    scroller.addEventListener('scroll', update, { passive: true });
    if (window.ResizeObserver) {
      const observer = new ResizeObserver(scheduleUpdate);
      observer.observe(scroller);
    }

    scrollbars.push({ update });
  });

  window.addEventListener('resize', scheduleUpdate);
  const mutationObserver = new MutationObserver(scheduleUpdate);
  mutationObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
  scheduleUpdate();
}

function init() {
  if (!state.currentId && chapters.length) {
    state.currentId = chapters[0].id;
  }

  if (window.innerWidth <= 760) {
    dom.app.classList.add('sidebar-collapsed');
  }

  applyTheme();
  applySettings();
  updateCompletionCount();
  bindEvents();
  setFavOnly(state.favOnly);
  renderCurrentChapter();
  initCustomScrollbars();
}

init();
