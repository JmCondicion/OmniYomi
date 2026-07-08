export type SourceItem = {
  id: string;
  name: string;
  lang: string;
  pinned?: boolean;
};

// TEMPORARY — replace with pluginManager's installed source list once
// the plugin system exists. Shape matches what a real Plugin/PluginItem
// will expose (id, name, lang) so the screen below won't need rewriting.
export const mockSources: SourceItem[] = [
  { id: 'demo-1', name: 'Manga Demo', lang: 'English', pinned: true },
  { id: 'demo-2', name: 'Scan Source', lang: 'English' },
  { id: 'demo-3', name: 'MultiReader', lang: 'Multi' },
  { id: 'demo-4', name: 'Toon Hub', lang: 'Multi' },
];