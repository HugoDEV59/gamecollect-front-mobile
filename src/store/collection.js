import { ApplicationSettings } from '@nativescript/core';

const COLLECTION_KEY = 'user_collection';

export const collectionStore = {
  // Récupérer la collection locale
  getLocalCollection() {
    try {
      const data = ApplicationSettings.getString(COLLECTION_KEY, '[]');
      return JSON.parse(data);
    } catch (e) {
      return [];
    }
  },

  // Sauvegarder la collection locale
  saveLocalCollection(collection) {
    try {
      ApplicationSettings.setString(COLLECTION_KEY, JSON.stringify(collection));
    } catch (e) {
      console.error('Erreur sauvegarde collection:', e);
    }
  },

  // Ajouter un jeu localement
  addToLocal(gameId, notePerso = null) {
    const collection = this.getLocalCollection();
    
    // Vérifier si déjà présent
    if (collection.some(item => item.gameId === gameId)) {
      return false;
    }

    collection.push({
      gameId: gameId,
      notePerso: notePerso,
      dateAjout: new Date().toISOString()
    });

    this.saveLocalCollection(collection);
    return true;
  },

  // Ajouter un jeu provenant du catalogue local (API publique)
  // On ne connaît pas forcément le gameId backend, donc on stocke des infos différentes.
  addFromCatalog(catalogGame, formatPossession = 'Inconnu') {
    if (!catalogGame || !catalogGame.externalId) {
      return false;
    }

    const collection = this.getLocalCollection();

    // Éviter les doublons sur l'externalId du catalogue
    if (collection.some(item => item.externalId === catalogGame.externalId)) {
      return false;
    }

    collection.push({
      source: 'catalog',
      externalId: catalogGame.externalId,
      title: catalogGame.title,
      platform: catalogGame.platform,
      formatPossession,
      dateAjout: new Date().toISOString()
    });

    this.saveLocalCollection(collection);
    return true;
  },

  // Retirer un jeu localement
  removeFromLocal(gameId) {
    let collection = this.getLocalCollection();
    collection = collection.filter(item => item.gameId !== gameId);
    this.saveLocalCollection(collection);
  },

  // Vérifier si un jeu est dans la collection locale
  isInLocal(gameId) {
    const collection = this.getLocalCollection();
    return collection.some(item => item.gameId === gameId);
  },

  // Synchroniser avec le serveur (à appeler quand le backend est dispo)
  async syncWithServer(api) {
    try {
      const localCollection = this.getLocalCollection();
      const serverCollection = await api.getMyCollection();

      // Fusionner les collections
      // TODO: Implémenter la logique de fusion
      
      return true;
    } catch (error) {
      console.error('Erreur sync collection:', error);
      return false;
    }
  }
};


