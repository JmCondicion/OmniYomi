import { eq, desc } from 'drizzle-orm';
import type { ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import { mangaSchema, chapterSchema, type MangaInsert, type ChapterInsert } from '../schemas';

type DB = ExpoSQLiteDatabase<typeof import('../schemas').schema>;

export async function getMangaById(db: DB, id: number) {
  return db.query.manga.findFirst({ where: eq(mangaSchema.id, id) });
}

export async function getLibraryManga(db: DB) {
  return db.query.manga.findMany({
    where: eq(mangaSchema.inLibrary, true),
    orderBy: desc(mangaSchema.lastUpdatedAt),
  });
}

export async function insertManga(db: DB, data: MangaInsert) {
  const [row] = await db.insert(mangaSchema).values(data).returning();
  return row;
}

export async function getChaptersForManga(db: DB, mangaId: number) {
  return db.query.chapter.findMany({
    where: eq(chapterSchema.mangaId, mangaId),
    orderBy: chapterSchema.chapterNumber,
  });
}

export async function insertChapters(db: DB, chapters: ChapterInsert[]) {
  if (chapters.length === 0) return [];
  return db.insert(chapterSchema).values(chapters).returning();
}

export async function markChapterProgress(db: DB, chapterId: number, lastPage: number, pageCount: number) {
  return db.update(chapterSchema).set({ lastPage, unread: lastPage < pageCount - 1 }).where(eq(chapterSchema.id, chapterId));
}