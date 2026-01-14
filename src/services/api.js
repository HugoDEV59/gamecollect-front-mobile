import { Http } from '@nativescript/core';
import { authStore } from '../store/auth';

const BASE_URL = 'http://10.0.2.2:8080/api'; // Pour émulateur Android

// Helper pour les requêtes avec authentification
function getHeaders() {
  const token = authStore.getToken();
  const headers = {
    'Content-Type': 'application/json'
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return headers;
}

// Helper pour gérer les erreurs (robuste même si la réponse n'est pas du JSON)
function handleError(error, defaultMessage = 'Une erreur est survenue') {
  console.error('API Error (brut):', error);

  // Erreur réseau / HTTP avec réponse
  if (error && error.response) {
    const statusCode = error.response.statusCode;
    let messageFromServer = null;

    try {
      const raw = error.response.content?.toString
        ? error.response.content.toString()
        : '';

      if (raw && raw.trim().startsWith('{')) {
        const json = JSON.parse(raw);
        if (json && json.message) {
          messageFromServer = json.message;
        }
      }
    } catch (parseErr) {
      // On ignore les erreurs de parsing JSON ici pour éviter "Unexpected end of JSON input"
      console.warn('API Error: réponse non-JSON ou vide, message brut ignoré.');
    }

    if (statusCode === 401) {
      authStore.logout();
      throw new Error('Session expirée. Veuillez vous reconnecter.');
    }

    if (messageFromServer) {
      throw new Error(messageFromServer);
    }

    throw new Error(`Erreur ${statusCode}: ${defaultMessage}`);
  }

  // Erreur générique (pas de response)
  throw new Error(defaultMessage);
}

export const api = {
  // ========== AUTHENTIFICATION ==========
  async login(email, password) {
    try {
      const response = await Http.request({
        url: `${BASE_URL}/auth/login`,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        content: JSON.stringify({ email, password })
      });

      const raw = response.content?.toString
        ? response.content.toString()
        : '';

      let data = null;
      if (raw && raw.trim().startsWith('{')) {
        try {
          data = JSON.parse(raw);
        } catch (e) {
          console.error('Erreur parsing JSON login:', e, raw);
        }
      }

      if (!data || !data.token) {
        // Le backend a peut-être renvoyé un message texte (erreur métier)
        const message =
          raw && !raw.trim().startsWith('{')
            ? raw
            : 'Réponse de connexion invalide.';
        throw new Error(message);
      }

      console.log('✅ Login réussi:', data);

      authStore.login({
        token: data.token,
        userId: data.userId,
        username: data.username,
        role: data.role
      });

      return data;
    } catch (error) {
      console.error('Erreur login API:', error);
      // Laisse le composant gérer l'affichage de l'erreur
      throw new Error(error.message || 'Connexion impossible');
    }
  },

  async register(username, email, password) {
    try {
      const response = await Http.request({
        url: `${BASE_URL}/auth/register`,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        content: JSON.stringify({ username, email, password })
      });

      const raw = response.content?.toString
        ? response.content.toString()
        : '';

      let data = null;
      if (raw && raw.trim().startsWith('{')) {
        try {
          data = JSON.parse(raw);
        } catch (e) {
          console.error('Erreur parsing JSON register:', e, raw);
        }
      }

      if (!data || !data.token) {
        // Par exemple : \"Email déjà utilisé\" renvoyé en texte brut
        const message =
          raw && !raw.trim().startsWith('{')
            ? raw
            : "Réponse d'inscription invalide.";
        throw new Error(message);
      }

      console.log('✅ Inscription réussie:', data);

      authStore.login({
        token: data.token,
        userId: data.userId,
        username: data.username,
        role: data.role
      });

      return data;
    } catch (error) {
      console.error('Erreur inscription API:', error);
      // On propage un message propre au composant LoginPage
      throw new Error(error.message || 'Inscription impossible');
    }
  },

  // ========== JEUX ==========
  async getGames(page = 1, pageSize = 100) {
    try {
      const response = await Http.request({
        url: `${BASE_URL}/games?page=${page}&pageSize=${pageSize}`,
        method: 'GET',
        headers: getHeaders()
      });
      
      if (response.statusCode === 204 || !response.content) {
        console.log('✅ Aucun jeu disponible');
        return [];
      }
      
      const content = response.content.toString();
      if (!content || content.trim() === '') {
        console.log('✅ Aucun jeu disponible');
        return [];
      }
      
      const data = JSON.parse(content);
      console.log(`✅ ${data.length} jeux récupérés`);
      return data;
    } catch (error) {
      console.error('Erreur getGames:', error);
      if (error.message && error.message.includes('JSON')) {
        return [];
      }
      handleError(error, 'Impossible de charger les jeux');
    }
  },

  async getGameById(gameId) {
    try {
      const response = await Http.request({
        url: `${BASE_URL}/games/${gameId}`,
        method: 'GET',
        headers: getHeaders()
      });
      
      return response.content.toJSON();
    } catch (error) {
      handleError(error, 'Impossible de charger les détails du jeu');
    }
  },

  async createGame(gameData) {
    try {
      // gameData doit contenir : { titre, plateforme, anneeSortie?, imageUrl?, rarete? }
      const response = await Http.request({
        url: `${BASE_URL}/games`,
        method: 'POST',
        headers: getHeaders(),
        content: JSON.stringify(gameData)
      });
      
      const data = response.content.toJSON();
      console.log('✅ Jeu créé dans le backend:', data);
      return data;
    } catch (error) {
      console.error('Erreur création jeu:', error);
      // Si erreur 403 (Admin requis), on retourne un message clair
      if (error.response && error.response.statusCode === 403) {
        throw new Error('Seuls les administrateurs peuvent créer des jeux. Contacte un admin.');
      }
      handleError(error, 'Impossible de créer le jeu dans le catalogue');
    }
  },

  // ========== COLLECTION ==========
  async getMyCollection() {
    try {
      // Utiliser l'endpoint /mycollection qui retourne uniquement les jeux de l'utilisateur connecté
      const response = await Http.request({
        url: `${BASE_URL}/usergames/mycollection`,
        method: 'GET',
        headers: getHeaders()
      });
      
      // Gérer les réponses vides (204 No Content)
      if (response.statusCode === 204 || !response.content) {
        console.log('✅ Collection vide');
        return [];
      }
      
      const content = response.content.toString();
      if (!content || content.trim() === '') {
        console.log('✅ Collection vide');
        return [];
      }
      
      const data = JSON.parse(content);
      console.log(`✅ Ma collection récupérée: ${data.length} jeux`);
      if (data.length > 0) {
        console.log('📋 Détails:', data.map(ug => `GameId: ${ug.gameId || ug.GameId}`).join(', '));
      }
      return data;
    } catch (error) {
      console.error('Erreur getMyCollection:', error);
      // Si erreur de parsing JSON et réponse vide, retourner tableau vide
      if (error.message && error.message.includes('JSON')) {
        console.log('⚠️ Réponse vide, retour collection vide');
        return [];
      }
      handleError(error, 'Impossible de charger la collection');
    }
  },

  // Vérifier si un jeu précis est dans MA collection (backend)
  async checkIfInCollection(gameId) {
    try {
      const response = await Http.request({
        url: `${BASE_URL}/usergames/check/${gameId}`,
        method: 'GET',
        headers: getHeaders()
      });

      const content = response.content?.toString
        ? response.content.toString()
        : '';

      if (!content || content.trim() === '') {
        return { inCollection: false };
      }

      try {
        const data = JSON.parse(content);
        return {
          inCollection: !!data.inCollection
        };
      } catch (e) {
        console.error('Erreur parsing JSON checkIfInCollection:', e, content);
        return { inCollection: false };
      }
    } catch (error) {
      console.error('Erreur checkIfInCollection:', error);
      handleError(error, 'Impossible de vérifier la collection');
    }
  },

  async addToCollection(gameId, notePerso = null, statut = 'backlog', formatPossession = 'Physique') {
    try {
      const response = await Http.request({
        url: `${BASE_URL}/usergames`,
        method: 'POST',
        headers: getHeaders(),
        content: JSON.stringify({ 
          gameId, 
          notePerso,
          statut,
          formatPossession
        })
      });
      
      const data = response.content.toJSON();
      console.log('✅ Jeu ajouté à la collection:', data);
      return data;
    } catch (error) {
      handleError(error, 'Impossible d\'ajouter le jeu à la collection');
    }
  },

  async updateCollectionNote(gameId, notePerso) {
    try {
      // Récupérer l'utilisateur courant pour connaître son id
      const currentUser = authStore.getUser();
      const userId = currentUser.userId || currentUser.id;

      const response = await Http.request({
        url: `${BASE_URL}/usergames/${userId}/${gameId}`,
        method: 'PUT',
        headers: getHeaders(),
        content: JSON.stringify({ notePerso })
      });

      console.log('✅ Note mise à jour pour le jeu', gameId, '->', notePerso);
      return true;
    } catch (error) {
      handleError(error, 'Impossible de mettre à jour la note du jeu');
    }
  },

  async updateCollectionGame(userGameId, updates) {
    try {
      // updates peut contenir : { notePerso?, statut?, formatPossession? }
      const response = await Http.request({
        url: `${BASE_URL}/usergames/byid/${userGameId}`,
        method: 'PUT',
        headers: getHeaders(),
        content: JSON.stringify(updates)
      });

      console.log('✅ Jeu mis à jour dans la collection:', userGameId, updates);
      return true;
    } catch (error) {
      handleError(error, 'Impossible de mettre à jour le jeu dans la collection');
    }
  },

  async removeFromCollection(userId, gameId) {
    try {
      // Trouver l'UserGameId correspondant
      const collection = await this.getMyCollection();
      const userGame = collection.find(ug => ug.gameId === gameId || ug.GameId === gameId);
      
      if (!userGame) {
        throw new Error('Jeu introuvable dans la collection');
      }
      
      const userGameId = userGame.userGameId || userGame.UserGameId;
      
      await Http.request({
        url: `${BASE_URL}/usergames/byid/${userGameId}`,
        method: 'DELETE',
        headers: getHeaders()
      });
      
      console.log('✅ Jeu supprimé de la collection');
      return true;
    } catch (error) {
      handleError(error, 'Impossible de supprimer le jeu');
    }
  },

  // ========== REVIEWS (AVIS) ==========
  // Tous les avis (tous jeux, toutes personnes) – utilisé pour les stats globales / GameDetails
  async getReviews() {
    try {
      const response = await Http.request({
        url: `${BASE_URL}/reviews`,
        method: 'GET',
        headers: getHeaders()
      });

      if (response.statusCode === 204 || !response.content) {
        console.log('✅ Aucun avis pour le moment (getReviews)');
        return [];
      }

      const content = response.content.toString();
      if (!content || content.trim() === '') {
        console.log('✅ Aucun avis pour le moment (getReviews, body vide)');
        return [];
      }

      const data = JSON.parse(content);
      console.log(`✅ ${data.length} avis récupérés (getReviews)`);
      return data;
    } catch (error) {
      console.error('Erreur getReviews:', error);
      if (error.message && error.message.includes('JSON')) {
        return [];
      }
      handleError(error, 'Impossible de charger les avis');
    }
  },

  async getMyReviews() {
    try {
      const response = await Http.request({
        url: `${BASE_URL}/reviews/my`,
        method: 'GET',
        headers: getHeaders()
      });
      
      if (response.statusCode === 204 || !response.content) {
        console.log('✅ Aucun avis pour le moment');
        return [];
      }
      
      const content = response.content.toString();
      if (!content || content.trim() === '') {
        console.log('✅ Aucun avis pour le moment');
        return [];
      }
      
      const data = JSON.parse(content);
      console.log(`✅ ${data.length} avis récupérés`);
      return data;
    } catch (error) {
      console.error('Erreur getMyReviews:', error);
      if (error.message && error.message.includes('JSON')) {
        return [];
      }
      handleError(error, 'Impossible de charger les avis');
    }
  },

  async getReviewsByGameId(gameId) {
    try {
      const response = await Http.request({
        url: `${BASE_URL}/reviews/game/${gameId}`,
        method: 'GET',
        headers: getHeaders()
      });
      
      return response.content.toJSON();
    } catch (error) {
      handleError(error, 'Impossible de charger les avis du jeu');
    }
  },

  async createReview(gameId, note, commentaire = '') {
    try {
      const response = await Http.request({
        url: `${BASE_URL}/reviews`,
        method: 'POST',
        headers: getHeaders(),
        content: JSON.stringify({ gameId, note, commentaire })
      });
      
      const data = response.content.toJSON();
      console.log('✅ Avis créé:', data);
      return data;
    } catch (error) {
      handleError(error, 'Impossible de créer l\'avis');
    }
  },

  // ========== UTILISATEURS ==========
  async getCurrentUser() {
    try {
      const response = await Http.request({
        url: `${BASE_URL}/users/me`,
        method: 'GET',
        headers: getHeaders()
      });
      
      return response.content.toJSON();
    } catch (error) {
      handleError(error, 'Impossible de charger le profil');
    }
  },

  async updateProfile(username, email) {
    try {
      const response = await Http.request({
        url: `${BASE_URL}/users/me`,
        method: 'PUT',
        headers: getHeaders(),
        content: JSON.stringify({ username, email })
      });
      
      const data = response.content.toJSON();
      
      // Mettre à jour le store local
      if (username) {
        authStore.updateUsername(username);
      }
      
      return data;
    } catch (error) {
      handleError(error, 'Impossible de mettre à jour le profil');
    }
  },

  // ========== STATS ==========
  async getStats() {
    try {
      const [collection, reviews] = await Promise.all([
        this.getMyCollection(),
        this.getMyReviews()
      ]);
      
      return {
        totalGames: collection.length,
        totalReviews: reviews.length,
        completedGames: collection.filter(g => g.statut === 'Terminé').length,
        averageNote: reviews.length > 0 
          ? reviews.reduce((acc, r) => acc + r.note, 0) / reviews.length 
          : 0
      };
    } catch (error) {
      console.error('Erreur chargement stats:', error);
      return {
        totalGames: 0,
        totalReviews: 0,
        completedGames: 0,
        averageNote: 0
      };
    }
  },

  // ========== FRIENDSHIPS (AMIS) ==========
  async getMyFriends() {
    try {
      const response = await Http.request({
        url: `${BASE_URL}/friendships`,
        method: 'GET',
        headers: getHeaders()
      });
      
      const content = response.content?.toString() || '';
      if (!content || content.trim() === '') {
        return [];
      }
      
      const data = JSON.parse(content);
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Erreur getMyFriends:', error);
      if (error.message && error.message.includes('JSON')) {
        return [];
      }
      handleError(error, 'Impossible de charger tes amis');
    }
  },

  async getFriendRequests() {
    try {
      console.log('📬 Récupération des demandes d\'amis...');
      const response = await Http.request({
        url: `${BASE_URL}/friendships/requests`,
        method: 'GET',
        headers: getHeaders()
      });
      
      const content = response.content?.toString() || '';
      console.log('📥 Réponse brute getFriendRequests:', content.substring(0, 500));
      
      if (!content || content.trim() === '') {
        console.log('⚠️ Réponse vide pour getFriendRequests');
        return { received: [], sent: [] };
      }
      
      const data = JSON.parse(content);
      console.log('✅ Demandes reçues:', data.received?.length || 0);
      console.log('✅ Demandes envoyées:', data.sent?.length || 0);
      console.log('📋 Détails received:', JSON.stringify(data.received));
      console.log('📋 Détails sent:', JSON.stringify(data.sent));
      
      return {
        received: Array.isArray(data.received) ? data.received : [],
        sent: Array.isArray(data.sent) ? data.sent : []
      };
    } catch (error) {
      console.error('❌ Erreur getFriendRequests:', error);
      return { received: [], sent: [] };
    }
  },

  async sendFriendRequest(friendUsername) {
    try {
      const response = await Http.request({
        url: `${BASE_URL}/friendships`,
        method: 'POST',
        headers: getHeaders(),
        content: JSON.stringify({ friendUsername })
      });
      
      const data = response.content.toJSON();
      console.log('✅ Demande d\'ami envoyée:', data);
      return data;
    } catch (error) {
      handleError(error, 'Impossible d\'envoyer la demande d\'ami');
    }
  },

  async acceptFriendRequest(friendshipId) {
    try {
      const response = await Http.request({
        url: `${BASE_URL}/friendships/${friendshipId}/accept`,
        method: 'PUT',
        headers: getHeaders()
      });
      
      console.log('✅ Demande d\'ami acceptée:', friendshipId);
      return true;
    } catch (error) {
      handleError(error, 'Impossible d\'accepter la demande d\'ami');
    }
  },

  async declineFriendRequest(friendshipId) {
    try {
      const response = await Http.request({
        url: `${BASE_URL}/friendships/${friendshipId}/decline`,
        method: 'PUT',
        headers: getHeaders()
      });
      
      console.log('✅ Demande d\'ami refusée:', friendshipId);
      return true;
    } catch (error) {
      handleError(error, 'Impossible de refuser la demande d\'ami');
    }
  },

  async removeFriend(friendshipId) {
    try {
      const response = await Http.request({
        url: `${BASE_URL}/friendships/${friendshipId}`,
        method: 'DELETE',
        headers: getHeaders()
      });
      
      console.log('✅ Ami retiré:', friendshipId);
      return true;
    } catch (error) {
      handleError(error, 'Impossible de retirer l\'ami');
    }
  },

  // ========== PUBLIC PROFILES ==========
  async getUserCollection(userId) {
    try {
      const response = await Http.request({
        url: `${BASE_URL}/usergames/user/${userId}`,
        method: 'GET',
        headers: getHeaders()
      });
      
      const content = response.content?.toString() || '';
      if (!content || content.trim() === '') {
        return [];
      }
      
      const data = JSON.parse(content);
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Erreur getUserCollection:', error);
      return [];
    }
  },

  async getPublicUserProfile(username) {
    try {
      const response = await Http.request({
        url: `${BASE_URL}/users/public/${username}`,
        method: 'GET',
        headers: getHeaders()
      });
      
      return response.content.toJSON();
    } catch (error) {
      handleError(error, 'Impossible de charger le profil public');
    }
  },

  async searchUsers(query) {
    try {
      console.log('🔍 Recherche utilisateurs avec query:', query);
      console.log('🔗 URL:', `${BASE_URL}/users/search?query=${encodeURIComponent(query)}`);
      
      const response = await Http.request({
        url: `${BASE_URL}/users/search?query=${encodeURIComponent(query)}`,
        method: 'GET',
        headers: getHeaders()
      });
      
      const content = response.content?.toString() || '';
      console.log('📥 Réponse brute (premiers 300 chars):', content.substring(0, 300));
      
      if (!content || content.trim() === '') {
        console.log('⚠️ Réponse vide');
        return [];
      }
      
      const data = JSON.parse(content);
      console.log('✅ Données parsées:', data);
      console.log('✅ Nombre de résultats:', Array.isArray(data) ? data.length : 'N/A');
      
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('❌ Erreur complète searchUsers:', error);
      console.error('❌ Message:', error.message);
      console.error('❌ Stack:', error.stack);
      return [];
    }
  },

  // ========== ADMIN ==========
  async getAllUsers() {
    try {
      console.log('👥 Récupération de tous les utilisateurs...');
      const response = await Http.request({
        url: `${BASE_URL}/users`,
        method: 'GET',
        headers: getHeaders()
      });
      
      console.log('📥 Status Code getAllUsers:', response.statusCode);
      const content = response.content?.toString() || '';
      console.log('📥 Réponse brute getAllUsers (300 chars):', content.substring(0, 300));
      
      if (!content || content.trim() === '') {
        console.warn('⚠️ Réponse vide pour getAllUsers');
        return [];
      }
      
      const data = JSON.parse(content);
      console.log('✅ Utilisateurs parsés:', Array.isArray(data) ? data.length : 'Non-array');
      console.log('📋 Premiers utilisateurs:', Array.isArray(data) ? data.slice(0, 3) : data);
      
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('❌ Erreur getAllUsers:', error);
      console.error('❌ Message:', error.message);
      handleError(error, 'Impossible de charger les utilisateurs');
      return [];
    }
  },

  async getAllCollections() {
    try {
      // Pour l'instant, on utilise la collection de l'utilisateur actuel
      // TODO: Créer un endpoint admin spécifique
      return await this.getMyCollection();
    } catch (error) {
      console.error('Erreur getAllCollections:', error);
      return [];
    }
  },

  async updateGame(gameId, gameData) {
    try {
      console.log('✏️ Mise à jour du jeu:', gameId, gameData);
      const response = await Http.request({
        url: `${BASE_URL}/games/${gameId}`,
        method: 'PUT',
        headers: getHeaders(),
        content: JSON.stringify(gameData)
      });
      
      console.log('✅ Jeu mis à jour, status:', response.statusCode);
      return true;
    } catch (error) {
      console.error('❌ Erreur updateGame:', error);
      handleError(error, 'Impossible de modifier le jeu');
      throw error;
    }
  },

  async deleteGame(gameId) {
    try {
      console.log('🗑️ Suppression du jeu:', gameId);
      const response = await Http.request({
        url: `${BASE_URL}/games/${gameId}`,
        method: 'DELETE',
        headers: getHeaders()
      });
      
      console.log('✅ Jeu supprimé, status:', response.statusCode);
      return true;
    } catch (error) {
      console.error('❌ Erreur deleteGame:', error);
      handleError(error, 'Impossible de supprimer le jeu');
      throw error;
    }
  },

  async deleteUser(userId) {
    try {
      await Http.request({
        url: `${BASE_URL}/users/${userId}`,
        method: 'DELETE',
        headers: getHeaders()
      });
      
      console.log('✅ Utilisateur supprimé');
      return true;
    } catch (error) {
      handleError(error, 'Impossible de supprimer l\'utilisateur');
    }
  },

  async deleteReview(reviewId) {
    try {
      console.log('🗑️ Suppression de l\'avis:', reviewId);
      const response = await Http.request({
        url: `${BASE_URL}/reviews/${reviewId}`,
        method: 'DELETE',
        headers: getHeaders()
      });
      
      console.log('✅ Avis supprimé, status:', response.statusCode);
      return true;
    } catch (error) {
      console.error('❌ Erreur deleteReview:', error);
      handleError(error, 'Impossible de supprimer l\'avis');
      throw error;
    }
  }
};
