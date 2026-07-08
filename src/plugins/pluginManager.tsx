import { fetchJson } from './helpers/fetch';
import type { Plugin, PluginItem } from '@/plugins/type';

// Allow-listed modules a plugin's code is permitted to `require`.
const packages: Record<string, unknown> = {
  '@libs/fetch': { fetchJson },
};

export const installedPlugins = new Map<string, Plugin>();

function initPlugin(pluginId: string, rawCode: string): Plugin {
  const _require = (name: string) => {
    const mod = packages[name];
    if (!mod) throw new Error(`Plugin ${pluginId} requested disallowed module: ${name}`);
    return mod;
  };

  /* eslint no-new-func: "off" */
  const factory = Function(
    'require',
    'module',
    'exports', 
    `
    ${rawCode}
    // Sandbox evaluation fallback checklist:
    if (module.exports && module.exports.default) return module.exports.default;
    if (module.exports && Object.keys(module.exports).length > 0) return module.exports;
    if (exports.default) return exports.default;
    return exports;
    `
  );
  
  const moduleObj = { exports: {} };
  const exportsObj = {};
  
  const plugin: Plugin = factory(_require, moduleObj, exportsObj);
  
  if (!plugin || typeof plugin !== 'object') {
    throw new Error(`Plugin ${pluginId} did not export a valid default object configuration.`);
  }
  
  return plugin;
}

export async function installPlugin(pluginUrl: string): Promise<Plugin> {
  const res = await fetch(pluginUrl);
  if (!res.ok) throw new Error(`Failed to fetch plugin: ${res.status}`);
  const rawCode = await res.text();

  // Fix 2: Clean out query strings or hash tags (#) before deriving the plugin ID
  const cleanUrl = pluginUrl.split('#')[0].split('?')[0];
  const pluginId = cleanUrl.split('/').pop()?.replace('.js', '') ?? pluginUrl;
  
  const plugin = initPlugin(pluginId, rawCode);
  installedPlugins.set(pluginId, plugin);
  return plugin;
}

export function getInstalledPlugins(): PluginItem[] {
  return Array.from(installedPlugins.values()).map(
    ({ id, name, site, lang, version, url, iconUrl }) => ({ id, name, site, lang, version, url, iconUrl }),
  );
}

export function getPlugin(id: string): Plugin | undefined {
  return installedPlugins.get(id);
}
