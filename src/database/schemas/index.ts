export { manga as mangaSchema, type MangaRow, type MangaInsert } from './manga';
export { chapter as chapterSchema, type ChapterRow, type ChapterInsert } from './chapter';

import { manga } from './manga';
import { chapter } from './chapter';

export const schema = { manga, chapter } as const;
export type Schema = typeof schema;