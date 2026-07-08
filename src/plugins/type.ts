export interface MangaItem {
  id: undefined;
  name: string;
  path: string;
  cover?: string;
}

export interface ChapterItem {
  name: string;
  path: string;
  chapterNumber?: number;
  releaseTime?: string;
}

export enum MangaStatus {
  Unknown = 'Unknown',
  Ongoing = 'Ongoing',
  Completed = 'Completed',
  Cancelled = 'Cancelled',
  OnHiatus = 'On Hiatus',
}

export interface SourceManga extends MangaItem {
  summary?: string;
  author?: string;
  artist?: string;
  status?: MangaStatus;
  genres?: string;
  chapters: ChapterItem[];
}

// Plugin's parseChapter returns page image URLs — this is the one real
// divergence from a novel-style plugin, which would return chapter text instead.
export interface PluginItem {
  id: string;
  name: string;
  site: string;
  lang: string;
  version: string;
  url: string; // raw JS code URL
  iconUrl: string;
}

export interface Plugin extends PluginItem {
  popularManga: (pageNo: number) => Promise<MangaItem[]>;
  parseManga: (mangaPath: string) => Promise<SourceManga>;
  parseChapterPages: (chapterPath: string) => Promise<string[]>;
  searchManga: (searchTerm: string, pageNo: number) => Promise<MangaItem[]>;
}