import { Http } from '@nativescript/core';

// API RAWG : énorme base de données de jeux vidéo
// Doc : https://rawg.io/apidocs
// ⚠️ Remplace "TON_API_KEY_ICI" par ta vraie clé RAWG (gratuite après inscription).
const RAWG_API_KEY = 'd3a9b9c67ad541e08a10ee379e1cf009';
const RAWG_BASE_URL = 'https://api.rawg.io/api';

export const publicGamesApi = {
  /**
   * Recherche des jeux à partir d'un mot-clé via RAWG.
   * Retourne un tableau normalisé :
   * { externalId, title, platform, thumb }
   */
  async searchGames(query) {
    if (!query || query.trim().length < 2) {
      return [];
    }

    if (!RAWG_API_KEY || RAWG_API_KEY === 'TON_API_KEY_ICI') {
      console.warn('⚠️ RAWG_API_KEY non configurée dans publicGamesApi.js');
      throw new Error(
        "L'API RAWG n'est pas configurée. Ajoute ta clé dans publicGamesApi.js."
      );
    }

    try {
      const url = `${RAWG_BASE_URL}/games?search=${encodeURIComponent(
        query.trim()
      )}&page_size=30&key=${RAWG_API_KEY}`;

      const response = await Http.getJSON(url);

      const results = (response && response.results) || [];

      // Normalisation des données RAWG
      return results.map((item) => {
        const primaryPlatform =
          item.platforms && item.platforms.length > 0
            ? item.platforms[0].platform?.name || 'Multi'
            : 'Multi';

        return {
          externalId: String(item.id),
          title: item.name,
          platform: primaryPlatform,
          thumb: item.background_image || null
        };
      });
    } catch (error) {
      console.error('Erreur recherche API RAWG:', error);
      throw new Error(
        "Impossible de contacter l'API RAWG. Vérifie ta connexion ou ta clé API."
      );
    }
  }
};


