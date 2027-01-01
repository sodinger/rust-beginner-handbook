// 使用 Vite 的 import.meta.glob 在构建时把所有章节打包进应用。
const chapterModules = import.meta.glob('./chapters/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

function parseFrontmatter(raw, fileName) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const meta = {};

  if (!match) {
    return { meta, body: raw, fileName };
  }

  for (const line of match[1].split(/\r?\n/)) {
    const colonIndex = line.indexOf(':');
    if (colonIndex <= 0) continue;

    const key = line.slice(0, colonIndex).trim();
    let value = line.slice(colonIndex + 1).trim();
    value = value.replace(/^['"]|['"]$/g, '');
    meta[key] = value;
  }

  return { meta, body: raw.slice(match[0].length), fileName };
}

function stripMarkdown(markdown) {
  return markdown
    .replace(/```[\s\S]*?```/g, (block) => block.replace(/```[^\n]*/g, ' '))
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s*/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/[*_~|]/g, ' ')
    .replace(/^\s*[-+*]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function countOccurrences(text, keyword) {
  if (!keyword) return 0;
  const lowerText = text.toLowerCase();
  const lowerKeyword = keyword.toLowerCase();
  let count = 0;
  let index = lowerText.indexOf(lowerKeyword);

  while (index !== -1) {
    count += 1;
    index = lowerText.indexOf(lowerKeyword, index + lowerKeyword.length);
  }

  return count;
}

function createSnippet(text, terms) {
  const lowerText = text.toLowerCase();
  let index = -1;

  for (const term of terms) {
    index = lowerText.indexOf(term.toLowerCase());
    if (index !== -1) break;
  }

  if (index === -1) {
    return text.slice(0, 110) + (text.length > 110 ? '…' : '');
  }

  const start = Math.max(0, index - 34);
  const end = Math.min(text.length, index + 96);
  return `${start > 0 ? '…' : ''}${text.slice(start, end)}${end < text.length ? '…' : ''}`;
}

const parsedChapters = Object.entries(chapterModules).map(([path, raw]) => {
  const fileName = path.split('/').pop() || path;
  const { meta, body } = parseFrontmatter(raw, fileName);
  const fallbackTitle = body.match(/^#\s+(.+)$/m)?.[1]?.trim() || fileName.replace(/\.md$/, '');
  const orderFromFile = Number.parseInt(fileName, 10);

  return {
    id: meta.id || fileName.replace(/\.md$/, ''),
    title: meta.title || fallbackTitle,
    group: meta.group || '其他',
    order: Number.isFinite(Number(meta.order))
      ? Number(meta.order)
      : Number.isFinite(orderFromFile)
        ? orderFromFile
        : 999,
    body,
    plainText: stripMarkdown(body),
  };
});

export const chapters = parsedChapters.sort((a, b) => {
  if (a.order !== b.order) return a.order - b.order;
  return a.title.localeCompare(b.title, 'zh-CN');
});

export function getChapter(id) {
  return chapters.find((chapter) => chapter.id === id) || null;
}

export function searchChapters(query) {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const terms = trimmed.split(/\s+/).filter(Boolean);

  return chapters
    .map((chapter) => {
      const searchable = `${chapter.title} ${chapter.group} ${chapter.plainText}`.toLowerCase();
      let score = 0;

      for (const term of terms) {
        const lowerTerm = term.toLowerCase();
        if (chapter.title.toLowerCase().includes(lowerTerm)) score += 14;
        if (chapter.group.toLowerCase().includes(lowerTerm)) score += 5;
        score += countOccurrences(chapter.plainText, term) * 2;
        score += countOccurrences(chapter.title, term) * 8;
      }

      // 多关键词需要全部命中，避免结果过宽。
      const allMatched = terms.every((term) => searchable.includes(term.toLowerCase()));
      if (!allMatched || score === 0) return null;

      return {
        ...chapter,
        score,
        snippet: createSnippet(chapter.plainText, terms),
      };
    })
    .filter(Boolean)
    // 搜索结果按章节顺序展示，保持与左侧目录一致。
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'zh-CN'))
    .slice(0, 20);
}
