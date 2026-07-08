// 1. Replaced require('@libs/fetch') with a clean native fetch utility helper
async function fetchJson(url, options = {}) {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return await response.json();
}

const BASE = 'https://api.mangadex.org';
const COVER_BASE = 'https://uploads.mangadex.org/covers';

function coverUrl(mangaId, fileName) {
  return `${COVER_BASE}/${mangaId}/${fileName}.256.jpg`;
}

exports.default = {
  id: 'mangadex-demo',
  name: 'MangaDex (Demo)',
  site: 'https://mangadex.org',
  lang: 'Multi',
  version: '1.0.0',
  url: '',
  iconUrl: '',

  popularManga: async (pageNo) => {
    const offset = (pageNo - 1) * 20;
    const data = await fetchJson(
      `${BASE}/manga?limit=20&offset=${offset}&order[followedCount]=desc&includes[]=cover_art`,
    );
    return data.data.map((m) => {
      const cover = m.relationships.find((r) => r.type === 'cover_art');
      return {
        id: undefined,
        name: m.attributes.title.en ?? Object.values(m.attributes.title)[0],
        path: m.id,
        cover: cover ? coverUrl(m.id, cover.attributes.fileName) : undefined,
      };
    });
  },

  searchManga: async (term, pageNo) => {
    const offset = (pageNo - 1) * 20;
    const data = await fetchJson(
      `${BASE}/manga?title=${encodeURIComponent(term)}&limit=20&offset=${offset}&includes[]=cover_art`,
    );
    return data.data.map((m) => {
      const cover = m.relationships.find((r) => r.type === 'cover_art');
      return {
        id: undefined,
        name: m.attributes.title.en ?? Object.values(m.attributes.title)[0],
        path: m.id,
        cover: cover ? coverUrl(m.id, cover.attributes.fileName) : undefined,
      };
    });
  },

  parseManga: async (mangaId) => {
    const data = await fetchJson(`${BASE}/manga/${mangaId}?includes[]=cover_art&includes[]=author`);
    const m = data.data;
    const cover = m.relationships.find((r) => r.type === 'cover_art');
    const author = m.relationships.find((r) => r.type === 'author');

    const chaptersData = await fetchJson(
      `${BASE}/manga/${mangaId}/feed?translatedLanguage[]=en&order[chapter]=asc&limit=100`,
    );

    return {
      id: undefined,
      name: m.attributes.title.en ?? Object.values(m.attributes.title)[0],
      path: mangaId,
      cover: cover ? coverUrl(mangaId, cover.attributes.fileName) : undefined,
      summary: m.attributes.description.en ?? '',
      author: author ? author.attributes.name : undefined,
      status: m.attributes.status,
      genres: m.attributes.tags.map((t) => t.attributes.name.en).join(', '),
      chapters: chaptersData.data.map((c) => ({
        name: c.attributes.title || `Chapter ${c.attributes.chapter}`,
        path: c.id,
        chapterNumber: parseFloat(c.attributes.chapter) || 0,
        releaseTime: c.attributes.publishAt,
      })),
    };
  },

  parseChapterPages: async (chapterId) => {
    const data = await fetchJson(`${BASE}/at-home/server/${chapterId}`);
    const { baseUrl, chapter } = data;
    return chapter.data.map((fileName) => `${baseUrl}/data/${chapter.hash}/${fileName}`);
  },
};
