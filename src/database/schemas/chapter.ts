import { index, integer, real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const chapter = sqliteTable(
  'MangaChapter',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    mangaId: integer('mangaId').notNull(),
    path: text('path').notNull(),
    name: text('name').notNull(),
    releaseTime: text('releaseTime'),
    chapterNumber: real('chapterNumber'),
    bookmark: integer('bookmark', { mode: 'boolean' }).default(false),
    unread: integer('unread', { mode: 'boolean' }).default(true),
    readTime: text('readTime'),
    isDownloaded: integer('isDownloaded', { mode: 'boolean' }).default(false),
    updatedTime: text('updatedTime'),
    // manga-specific: which page the reader last stopped on, and how many pages total
    lastPage: integer('lastPage').default(0),
    pageCount: integer('pageCount').default(0),
  },
  table => [
    uniqueIndex('manga_chapter_unique').on(table.mangaId, table.path),
    index('MangaChapterIndex').on(table.mangaId, table.chapterNumber, table.id),
  ],
);

export type ChapterRow = typeof chapter.$inferSelect;
export type ChapterInsert = typeof chapter.$inferInsert;