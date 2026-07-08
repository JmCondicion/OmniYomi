import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { getInstalledPlugins, getPlugin, installedPlugins } from '@/plugins/pluginManager';
import MangaCard from '@/components/MangaCard';
import { theme } from '@/constants/theme';

export default function BrowseScreen() {
  const router = useRouter();
  const [activeSourceId] = useState<string>('mangadex-demo');
  const [mangaList, setMangaList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchingCatalog, setFetchingCatalog] = useState(false);

  // 1. Silent core extension seeding on initial mount
  useEffect(() => {
    (async () => {
      try {
        const existing = getInstalledPlugins();
        if (existing.length === 0) {
          const pluginModule = await import('../../plugins/mangadex-demo.js');
          const pluginPayload = (pluginModule.default?.default || pluginModule.default || pluginModule) as any;
          const pluginId = pluginPayload.id || 'mangadex-demo';
          
          pluginPayload.id = pluginId;
          pluginPayload.name = pluginPayload.name || 'MangaDex (Demo)';
          pluginPayload.site = pluginPayload.site || 'https://mangadex.org';
          pluginPayload.lang = pluginPayload.lang || 'Multi';
          pluginPayload.version = pluginPayload.version || '1.0.0';
          
          installedPlugins.set(pluginId, pluginPayload);
        }
        
        // Directly fire off catalog retrieval once plugin map registry is populated
        await loadCatalogData(activeSourceId);
      } catch (error) {
        console.error("Aniyomi Plugin Core initialization crashed:", error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // 2. Fetcher engine loop querying MangaDex API
  const loadCatalogData = async (sourceId: string) => {
    setFetchingCatalog(true);
    try {
      const pluginInstance = getPlugin(sourceId);
      if (pluginInstance && pluginInstance.popularManga) {
        const rawData = await pluginInstance.popularManga(1);
        
        // Map raw payload results seamlessly to match your internal MangaRow schema
        const mappedData = rawData.map((m: any) => ({
          id: m.id ?? undefined,
          name: m.name || m.title || 'Untitled Manga', 
          cover: m.cover || m.coverUrl || undefined,
          path: m.path || '',
          chaptersUnread: 0, 
        }));
        
        setMangaList(mappedData);
      }
    } catch (err) {
      console.error("Error executing network scraper code:", err);
    } finally {
      setFetchingCatalog(false);
    }
  };

  // Full Screen Initial Loading State
  if (loading || fetchingCatalog) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme?.colors?.accent || '#208AEF'} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Title Header */}
      <Text style={styles.headerTitle}>MangaDex Catalog</Text>

      {/* Catalog Render Panel */}
      {mangaList.length === 0 ? (
        <Text style={styles.infoText}>No content found or network timeout.</Text>
      ) : (
        <FlatList
          key="manga-grid-view"
          data={mangaList}
          numColumns={3}
          keyExtractor={(item, index) => item.path || index.toString()}
          renderItem={({ item }) => (
            <MangaCard 
              manga={item} 
              onPress={() => router.push({
                pathname: '/reader/[chapterId]',
                params: { chapterId: item.path }
              })} 
            />
          )}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: theme?.colors?.background || '#121212', 
    paddingTop: 60,
    paddingHorizontal: 8
  },
  centerContainer: { 
    flex: 1, 
    backgroundColor: theme?.colors?.background || '#121212',
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  headerTitle: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    color: theme?.colors?.textPrimary || '#ffffff', 
    marginBottom: 20,
    paddingHorizontal: 8
  },
  infoText: { 
    color: '#888888', 
    fontSize: 14, 
    textAlign: 'center', 
    marginTop: 40 
  },
  listContent: { 
    paddingBottom: 40 
  },
});
