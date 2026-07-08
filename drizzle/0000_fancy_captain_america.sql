CREATE TABLE `MangaChapter` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`mangaId` integer NOT NULL,
	`path` text NOT NULL,
	`name` text NOT NULL,
	`releaseTime` text,
	`chapterNumber` real,
	`bookmark` integer DEFAULT false,
	`unread` integer DEFAULT true,
	`readTime` text,
	`isDownloaded` integer DEFAULT false,
	`updatedTime` text,
	`lastPage` integer DEFAULT 0,
	`pageCount` integer DEFAULT 0
);
--> statement-breakpoint
CREATE UNIQUE INDEX `manga_chapter_unique` ON `MangaChapter` (`mangaId`,`path`);--> statement-breakpoint
CREATE INDEX `MangaChapterIndex` ON `MangaChapter` (`mangaId`,`chapterNumber`,`id`);--> statement-breakpoint
CREATE TABLE `Manga` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`path` text NOT NULL,
	`pluginId` text NOT NULL,
	`name` text NOT NULL,
	`cover` text,
	`summary` text,
	`author` text,
	`artist` text,
	`status` text DEFAULT 'Unknown',
	`genres` text,
	`inLibrary` integer DEFAULT false,
	`chaptersUnread` integer DEFAULT 0,
	`totalChapters` integer DEFAULT 0,
	`lastReadAt` text,
	`lastUpdatedAt` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `manga_path_plugin_unique` ON `Manga` (`path`,`pluginId`);--> statement-breakpoint
CREATE INDEX `MangaIndex` ON `Manga` (`pluginId`,`path`,`id`,`inLibrary`);