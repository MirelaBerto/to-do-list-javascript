import { newItem } from './reducer.js';

export const LEGACY_KEY = 'to-do-list-mb';

// Converte a lista do app antigo ([{ name }]) em itens pessoais sem data.
export function migrateLegacy(storage) {
  try {
    const list = JSON.parse(storage.getItem(LEGACY_KEY) || '[]');
    if (!Array.isArray(list)) return [];
    return list
      .filter((x) => x && typeof x.name === 'string' && x.name.trim())
      .map((x) => newItem({ title: x.name.trim(), area: 'pessoal' }));
  } catch {
    return [];
  }
}
