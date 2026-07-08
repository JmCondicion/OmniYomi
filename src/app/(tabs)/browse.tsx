import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList, Pressable, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { getInstalledPlugins, getPlugin, installedPlugins } from '@/plugins/pluginManager';
import type { PluginItem } from '@/plugins/type';
import MangaCard from '@/components/MangaCard';
import { theme } from '@/constants/theme';

export default function BrowseScreen() {
  const router = useRouter();
  const [sources, setSources] = useState<PluginItem[]>([]);
  const [activeSourceId, setActiveSourceId] = useState<string | null>(null);
  
  // Catalog listing states
  const [mangaList, setMangaList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchingCatalog, setFetchingCatalog] = useState(false);

  // Initial mounting: Follows LNReader/Aniyomi static mapping guidelines
  useEffect(() => {
    (async () => {
      try {
        const existing = getInstalledPlugins();
        if (existing.length === 0) {
          const pluginModule = await import('../../plugins/mangadex-demo.js');
          
          // Unpacks both CommonJS exports and ESM modules identically
          const pluginPayload = (pluginModule.default?.default || pluginModule.default || pluginModule) as any;
          const pluginId = pluginPayload.id || 'mangadex-demo';
          
          // Ensure mandatory metadata contract fields exist sitting flat on the surface
          pluginPayload.id = pluginId;
          pluginPayload.name = pluginPayload.name || 'MangaDex (Demo)';
          pluginPayload.site = pluginPayload.site || 'https://mangadex.org';
          pluginPayload.lang = pluginPayload.lang || 'Multi';
          pluginPayload.version = pluginPayload.version || '1.0.0';
          
          installedPlugins.set(pluginId, pluginPayload);
        }
        setSources(getInstalledPlugins());
      } catch (error) {
        console.error("Aniyomi Plugin Core initialization crashed:", error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Fetch handler triggered when selecting an extension catalog row
  const handleSelectSource = async (sourceId: string) => {
    setActiveSourceId(sourceId);
    setFetchingCatalog(true);
    try {
      const pluginInstance = getPlugin(sourceId);
      if (pluginInstance && pluginInstance.popularManga) {
        // Triggers the LNReader plugin contract fetch loop 
        const rawData = await pluginInstance.popularManga(1);
        
        // Map the LNReader/Aniyomi network output fields to your app's internal MangaRow layout schema type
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
      console.error("Error executing dynamic network crawler code:", err);
    } finally {
      setFetchingCatalog(false);
    }
  };

  // View Loader Layout State A
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme?.colors?.accent || '#208AEF'} />
      </View>
    );
  }

  // View Loader Layout State B: User selected a source — display its live items grid configuration
  if (activeSourceId) {
    return (
      <View style={styles.container}>
        <View style={styles.catalogHeader}>
          <Pressable onPress={() => { setActiveSourceId(null); setMangaList([]); }}>
            <Text style={styles.backButton}>← Sources</Text>
          </Pressable>
          <Text style={styles.headerTitle}>MangaDex Catalog</Text>
        </View>

        {fetchingCatalog ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={theme?.colors?.accent || '#208AEF'} />
          </View>
        ) : mangaList.length === 0 ? (
          <Text style={styles.infoText}>No content found or network timeout.</Text>
        ) : (
          /* Fix: Separate FlatList instance explicitly dedicated to the 3-column manga grid layout layout structures */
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

  // View Loader Layout State C: Standard view showing our installed extension repository single-column lists
  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Extensions</Text>
      
      {sources.length === 0 ? (
        <Text style={styles.infoText}>No plugins available.</Text>
      ) : (
        /* Fix: Separate FlatList instance explicitly dedicated to single column tracking configurations */
        <FlatList
          key="extensions-list-view"
          data={sources}
          keyExtractor={(item, index) => item?.id || index.toString()}
          renderItem={({ item }) => (
            <Pressable style={styles.pluginRow} onPress={() => handleSelectSource(item.id)}>
              <View>
                <Text style={styles.pluginName}>{item?.name || 'Unknown Extension'}</Text>
                <Text style={styles.siteLink}>{item?.site || ''}</Text>
              </View>
              <Text style={styles.pluginVersion}>v{item?.version || '1.0.0'}</Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme?.colors?.background || '#121212', paddingTop: 60, paddingHorizontal: 16 },
  centerContainer: { flex: 1, backgroundColor: '#121212', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: theme?.colors?.textPrimary || '#ffffff', marginBottom: 20 },
  catalogHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  backButton: { color: theme?.colors?.accent || '#208AEF', fontSize: 16, marginRight: 16, fontWeight: '600' },
  infoText: { color: '#888888', fontSize: 14, textAlign: 'center', marginTop: 40 },
  pluginRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: theme?.colors?.surfaceElevated || '#1e1e1e', padding: 16, borderRadius: theme?.radius?.sm || 8, marginBottom: 12 },
  pluginName: { fontSize: 16, fontWeight: '500', color: '#ffffff' },
  siteLink: { fontSize: 12, color: '#888888', marginTop: 2 },
  pluginVersion: { fontSize: 12, color: theme?.colors?.accent || '#208AEF' },
  listContent: { paddingHorizontal: 4, paddingBottom: 40 },
});
