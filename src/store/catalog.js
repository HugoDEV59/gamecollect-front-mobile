import { ApplicationSettings } from '@nativescript/core';

const CATALOG_KEY = 'gc_local_catalog';

export const catalogStore = {
  getAll() {
    try {
      const raw = ApplicationSettings.getString(CATALOG_KEY, '[]');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error('Erreur lecture catalogue local:', e);
      return [];
    }
  },

  saveAll(catalog) {
    try {
      ApplicationSettings.setString(CATALOG_KEY, JSON.stringify(catalog || []));
    } catch (e) {
      console.error('Erreur sauvegarde catalogue local:', e);
    }
  },

  existsByExternalId(externalId) {
    const catalog = this.getAll();
    return catalog.some((g) => g.externalId === externalId);
  },

  addFromPublicGame(publicGame) {
    if (!publicGame || !publicGame.externalId) return false;

    const catalog = this.getAll();

    if (this.existsByExternalId(publicGame.externalId)) {
      return false;
    }

    catalog.push({
      externalId: publicGame.externalId,
      title: publicGame.title,
      platform: publicGame.platform,
      thumb: publicGame.thumb || null,
      addedAt: new Date().toISOString()
    });

    this.saveAll(catalog);
    return true;
  }
};

