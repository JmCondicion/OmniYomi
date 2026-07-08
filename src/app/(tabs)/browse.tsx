import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList, Pressable, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { getInstalledPlugins, getPlugin, installedPlugins } from '@/plugins/pluginManager';
import type { PluginItem } from '@/plugins/type';
import MangaCard from '@/components/MangaCard';
import { theme } from '@/constants/theme';

type TabType = 'catalog' | 'extensions';

export default function BrowseScreen() {
  const router = useRouter();
  const [currentTab, setCurrentTab] = useState<TabType>('catalog');
  const [sources, setSources] = useState<PluginItem[]>([]);
  const [activeSourceId, setActiveSourceId] = useState<string>('mangadex-demo');
  
  // Catalog states
  const [mangaList, setMangaList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchingCatalog, setFetchingCatalog] = useState(false);

  // 1. Core Extension Seeding on App Mount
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
        
        const initializedSources = getInstalledPlugins();
        setSources(initializedSources);
        
        // Auto-select first available source as default catalog view matching Aniyomi
        if (initializedSources.length > 0) {
          loadCatalogData(activeSourceId);
        }
      } catch (error) {
        console.error("Aniyomi Plugin Core initialization crashed:", error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // 2. Fetcher loop linked directly to active scraper engine
  const loadCatalogData = async (sourceId: string) => {
    setFetchingCatalog(true);
    try {
      const pluginInstance = getPlugin(sourceId);
      if (pluginInstance && pluginInstance.popularManga) {
        const rawData = await pluginInstance.popularManga(1);
        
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

  // Triggered when switching extensions from the Extension manager listing tab
  const handleSelectSource = async (sourceId: string) => {
    setActiveSourceId(sourceId);
    setCurrentTab('catalog'); // Swap tabs instantly 
    await loadCatalogData(sourceId);
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme?.colors?.accent || '#208AEF'} />
      </View>
    );
  }

  const activePluginMetadata = sources.find(s => s.id === activeSourceId);

  return (
    <View style={styles.container}>
      {/* 3. Aniyomi Styled Navigation Selector Bar Header */}
      <View style={styles.tabContainer}>
        <Pressable 
          style={[styles.tabButton, currentTab === 'catalog' && styles.activeTabButton]}
          onPress={() => setCurrentTab('catalog')}
        >
          <Text style={[styles.tabText, currentTab === 'catalog' && styles.activeTabText]}>
            {activePluginMetadata ? activePluginMetadata.name : 'Catalog'}
          </Text>
        </Pressable>

        <Pressable 
          style={[styles.tabButton, currentTab === 'extensions' && styles.activeTabButton]}
          onPress={() => setCurrentTab('extensions')}
        >
          <Text style={[styles.tabText, currentTab === 'extensions' && styles.activeTabText]}>
            Extensions ({sources.length})
          </Text>
        </Pressable>
      </View>

      {/* VIEW PANEL A: MAIN CATALOG MANGA COVER TILES GRID */}
      {currentTab === 'catalog' && (
        <View style={{ flex: 1 }}>
          {fetchingCatalog ? (
            <View style={styles.centerContainer}>
              <ActivityIndicator size="large" color={theme?.colors?.accent || '#208AEF'} />
            </View>
          ) : mangaList.length === 0 ? (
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
      )}

      {/* VIEW PANEL B: ANIYOMI-STYLE EXTENSION MANAGER PANEL */}
      {currentTab === 'extensions' && (
        <View style={{ flex: 1 }}>
          <FlatList
            key="extensions-list-view"
            data={sources}
            keyExtractor={(item, index) => item?.id || index.toString()}
            renderItem={({ item }) => (
              <Pressable 
                style={[styles.pluginRow, item.id === activeSourceId && styles.activePluginRow]} 
                onPress={() => handleSelectSource(item.id)}
              >
                <View>
                  <Text style={styles.pluginName}>{item?.name}</Text>
                  <Text style={styles.siteLink}>{item?.site}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.pluginVersion}>v{item?.version}</Text>
                  {item.id === activeSourceId && <Text style={styles.activeLabel}>Active</Text>}
                </View>
              </Pressable>
            )}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme?.colors?.background || '#121212', paddingTop: 50 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  tabContainer: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#222', paddingHorizontal: 16, marginBottom: 16 },
  tabButton: { paddingVertical: 12, marginRight: 24, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  activeTabButton: { borderBottomColor: theme?.colors?.accent || '#208AEF' },
  tabText: { fontSize: 16, fontWeight: '600', color: '#888' },
  activeTabText: { color: '#fff' },
  infoText: { color: '#888888', fontSize: 14, textAlign: 'center', marginTop: 40 },
  pluginRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: theme?.colors?.surfaceElevated || '#1e1e1e', padding: 16, borderRadius: theme?.radius?.sm || 8, marginBottom: 12, marginHorizontal: 16 },
  activePluginRow: { borderWidth: 1, borderColor: theme?.colors?.accent || '#208AEF' },
  pluginName: { fontSize: 16, fontWeight: '500', color: '#ffffff' },
  siteLink: { fontSize: 12, color: '#888888', marginTop: 2 },
  pluginVersion: { fontSize: 12, color: theme?.colors?.accent || '#208AEF' },
  activeLabel: { fontSize: 10, color: theme?.colors?.accent || '#208AEF', fontWeight: 'bold', marginTop: 4 },
  listContent: { paddingHorizontal: 8, paddingBottom: 40 },
});
