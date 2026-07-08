import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { theme } from '@/constants/theme';
import MangaCard from '@/components/MangaCard';
import type { MangaRow } from '@/database/schemas';

import { useDrizzleDb } from '@/database/useDb';
import { getLibraryManga, insertManga, insertChapters } from '@/database/queries/MangaQueries';

export default function LibraryScreen() {
  const db = useDrizzleDb();
  const router = useRouter();
  const [manga, setManga] = useState<MangaRow[]>([]);

  const refresh = useCallback(async () => {
    const rows = await getLibraryManga(db);
    setManga(rows);
  }, [db]);


    useFocusEffect(
        useCallback(() => {
            refresh();
        }, [refresh]),
    );

    // TEMPORARY dev helper — inserts one fake manga so you can see the pipeline
    // work before any real plugin/scraper exists. Delete this once Browse exists.
const addTestManga = async () => {
    const row = await insertManga(db, {
      path: `/test-manga-${Date.now()}`,
      pluginId: 'dev-test',
      name: `Test Manga ${manga.length + 1}`,
      cover: 'https://placehold.co/300x450/1a1a1a/8c9eff?text=Cover',
      status: 'Ongoing',
      inLibrary: true,
      totalChapters: 3,
      chaptersUnread: 3,
      lastUpdatedAt: new Date().toISOString(),
    });
    if (row) {
      await insertChapters(
        db,
        [1, 2, 3].map(n => ({
          mangaId: row.id,
          path: `/test-manga-${row.id}/chapter-${n}`,
          name: `Chapter ${n}`,
          chapterNumber: n,
        })),
      );
    }
    refresh();
  };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Manga</Text>
                <Pressable style={styles.devButton} onPress={addTestManga}>
                    <Text style={styles.devButtonText}>+ Add test manga</Text>
                </Pressable>
            </View>

            {manga.length === 0 ? (
                <View style={styles.empty}>
                    <Text style={styles.emptyText}>Your library is empty</Text>
                </View>
            ) : (
                <FlatList
                    data={manga}
                    keyExtractor={item => String(item.id)}
                    numColumns={3}
                    contentContainerStyle={styles.grid}
                    renderItem={({ item }) => (
                        <MangaCard
                            manga={item}
                            onPress={() => router.push(`/manga/${item.id}`)}
                        />
                    )}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: theme.spacing.md,
        paddingTop: theme.spacing.lg,
        paddingBottom: theme.spacing.sm,
    },
    headerTitle: { color: theme.colors.textPrimary, fontSize: 28, fontWeight: '600' },
    devButton: {
        backgroundColor: theme.colors.surfaceElevated,
        borderRadius: theme.radius.lg,
        paddingHorizontal: theme.spacing.sm,
        paddingVertical: 6,
    },
    devButtonText: { color: theme.colors.accent, fontSize: 12 },
    grid: { paddingHorizontal: '1%' },
    empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    emptyText: { color: theme.colors.textSecondary },
});