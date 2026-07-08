import { eq, desc } from 'drizzle-orm';
import { drizzleDb } from '../db';
import { mangaSchema, chapterSchema, type MangaInsert, type ChapterInsert } from '../schemas';

export async function getMangaById(id: number) {
  return drizzleDb.query.manga.findFirst({ where: eq(mangaSchema.id, id) });
}

export async function getLibraryManga() {
  return drizzleDb.query.manga.findMany({
    where: eq(mangaSchema.inLibrary, true),
    orderBy: desc(mangaSchema.lastUpdatedAt),
  });
}

export async function insertManga(data: MangaInsert) {
  const [row] = await drizzleDb.insert(mangaSchema).values(data).returning();
  return row;
}

export async function getChaptersForManga(mangaId: number) {
  return drizzleDb.query.chapter.findMany({
    where: eq(chapterSchema.mangaId, mangaId),
    orderBy: chapterSchema.chapterNumber,
  });
}

export async function insertChapters(chapters: ChapterInsert[]) {
  if (chapters.length === 0) return [];
  return drizzleDb.insert(chapterSchema).values(chapters).returning();
}

export async function markChapterProgress(chapterId: number, lastPage: number, pageCount: number) {
  return drizzleDb
    .update(chapterSchema)
    .set({ lastPage, unread: lastPage < pageCount - 1 })
    .where(eq(chapterSchema.id, chapterId));
}