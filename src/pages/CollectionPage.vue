<template>
  <ScrollView class="collection-scroll">
    <StackLayout class="screen">
      <!-- Header avec stats (hero) -->
      <StackLayout class="header-section">
        <GridLayout columns="*, auto" class="header-row">
          <StackLayout col="0">
            <Label text="Ma Collection" class="page-title" />
            <Label
              :text="totalGames + ' jeux • ' + completedGames + ' terminés'"
              class="page-subtitle"
              textWrap="true"
            />
          </StackLayout>
          <StackLayout col="1" class="header-icon-badge">
            <Label text="📚" class="header-emoji" />
          </StackLayout>
        </GridLayout>
        
        <!-- Stats cards -->
        <GridLayout columns="*, *" rows="auto, auto" class="stats-cards">
          <StackLayout col="0" row="0" class="stat-card stat-primary">
            <Label text="📚" class="stat-card-emoji" />
            <Label :text="totalGames" class="stat-card-number" />
            <Label text="Jeux" class="stat-card-label" />
          </StackLayout>
          
          <StackLayout col="1" row="0" class="stat-card stat-secondary">
            <Label text="✅" class="stat-card-emoji" />
            <Label :text="completedGames" class="stat-card-number" />
            <Label text="Terminés" class="stat-card-label" />
          </StackLayout>
          
          <StackLayout col="0" row="1" class="stat-card stat-accent">
            <Label text="📀" class="stat-card-emoji" />
            <Label :text="physicalGames" class="stat-card-number" />
            <Label text="Physique" class="stat-card-label" />
          </StackLayout>
          
          <StackLayout col="1" row="1" class="stat-card stat-success">
            <Label text="💾" class="stat-card-emoji" />
            <Label :text="digitalGames" class="stat-card-number" />
            <Label text="Digital" class="stat-card-label" />
          </StackLayout>
        </GridLayout>
      </StackLayout>

      <!-- Filtres -->
      <StackLayout class="filters-section">
        <Label text="Filtres" class="section-subtitle" />
        
        <!-- Type de jeu -->
        <GridLayout columns="*, *, *" class="filter-group">
          <Button
            col="0"
            :text="'Tout (' + allGames.length + ')'"
            :class="['filter-btn', filterType === 'all' ? 'filter-btn-active' : '']"
            @tap="filterType = 'all'"
          />
          <Button
            col="1"
            :text="'Physique (' + physicalGames + ')'"
            :class="['filter-btn', filterType === 'physical' ? 'filter-btn-active' : '']"
            @tap="filterType = 'physical'"
          />
          <Button
            col="2"
            :text="'Digital (' + digitalGames + ')'"
            :class="['filter-btn', filterType === 'digital' ? 'filter-btn-active' : '']"
            @tap="filterType = 'digital'"
          />
        </GridLayout>

        <!-- Statut -->
        <GridLayout columns="*, *, *" class="filter-group">
          <Button
            col="0"
            text="Backlog"
            :class="['filter-btn-small', filterStatus === 'backlog' ? 'filter-btn-active' : '']"
            @tap="filterStatus = filterStatus === 'backlog' ? null : 'backlog'"
          />
          <Button
            col="1"
            text="En cours"
            :class="['filter-btn-small', filterStatus === 'playing' ? 'filter-btn-active' : '']"
            @tap="filterStatus = filterStatus === 'playing' ? null : 'playing'"
          />
          <Button
            col="2"
            text="Terminé"
            :class="['filter-btn-small', filterStatus === 'completed' ? 'filter-btn-active' : '']"
            @tap="filterStatus = filterStatus === 'completed' ? null : 'completed'"
          />
        </GridLayout>
      </StackLayout>

      <!-- Liste des jeux -->
      <StackLayout class="games-section">
        <GridLayout columns="*, auto" class="section-header">
          <Label col="0" :text="filteredGames.length + ' jeux'" class="section-subtitle" />
          <Button col="1" text="+ Ajouter" class="btn-add" @tap="goToTab && goToTab('games')" />
        </GridLayout>

        <!-- État de chargement -->
        <StackLayout v-if="loading" class="loading-state">
          <Label text="🔄" class="loading-emoji" />
          <Label text="Chargement de ta collection..." class="loading-text" />
        </StackLayout>

        <!-- Erreur -->
        <StackLayout v-else-if="error" class="error-state">
          <Label text="❌" class="error-emoji" />
          <Label :text="error" class="error-text" />
          <Button text="Réessayer" class="btn-retry" @tap="loadCollection()" />
        </StackLayout>

        <!-- État vide -->
        <StackLayout v-else-if="filteredGames.length === 0" class="empty-state">
          <Label text="📦" class="empty-emoji" />
          <Label text="Aucun jeu trouvé" class="empty-title" />
          <Label
            :text="allGames.length === 0 ? 'Commence ta collection en ajoutant des jeux depuis l\'onglet Jeux' : 'Essaie de modifier les filtres'"
            class="empty-text"
            textWrap="true"
          />
        </StackLayout>

        <!-- Liste -->
        <StackLayout
          v-else
          v-for="game in filteredGames"
          :key="game.id"
          class="game-card"
          @tap="selectGame(game)"
        >
          <GridLayout columns="auto, *, auto" rows="auto, auto, auto">
            <!-- Icône -->
            <Label col="0" rowSpan="3" :text="game.icon || '🎮'" class="game-card-icon" />

            <!-- Titre -->
            <Label
              col="1"
              row="0"
              :text="game.title"
              class="game-card-title"
              textWrap="true"
            />

            <!-- Plateforme + Type -->
            <StackLayout col="1" row="1" orientation="horizontal" class="game-card-meta">
              <Label :text="game.platform" class="game-card-platform" />
              <Label :text="' • '" class="game-card-separator" />
              <Label :text="game.type === 'physical' ? '📀 Physique' : '💾 Digital'" class="game-card-type" />
            </StackLayout>

            <!-- Statut -->
            <StackLayout col="1" row="2" orientation="horizontal" class="game-card-status-row">
              <Label
                :text="getStatusLabel(game.status)"
                :class="['game-card-status', 'status-' + (game.status || 'backlog')]"
              />
              <Label
                v-if="game.note !== null && game.note !== undefined"
                :text="'⭐ ' + game.note + '/5'"
                class="game-card-note"
              />
            </StackLayout>

            <!-- Actions -->
            <StackLayout col="2" rowSpan="3" class="game-card-actions" @tap="showGameActions(game)">
              <Label text="⋮" class="game-card-menu" />
            </StackLayout>
          </GridLayout>
        </StackLayout>
      </StackLayout>

      <!-- Espaceur final -->
      <StackLayout height="80" />
    </StackLayout>
  </ScrollView>
</template>

<script>
import { authStore } from '../store/auth';
import { api } from '../services/api';
import { collectionStore } from '../store/collection';
import { action, confirm } from '@nativescript/core/ui/dialogs';
import { eventBus } from '~/services/eventBus';

export default {
  props: ['goToTab'],
  data() {
    return {
      allGames: [],
      filterType: 'all',
      filterStatus: null,
      loading: false,
      error: null
    };
  },
  computed: {
    totalGames() {
      return this.allGames.length;
    },
    completedGames() {
      return this.allGames.filter(g => g.status === 'completed').length;
    },
    physicalGames() {
      return this.allGames.filter(g => g.type === 'physical').length;
    },
    digitalGames() {
      return this.allGames.filter(g => g.type === 'digital').length;
    },
    filteredGames() {
      let games = [...this.allGames];

      // Filtre par type
      if (this.filterType === 'physical') {
        games = games.filter(g => g.type === 'physical');
      } else if (this.filterType === 'digital') {
        games = games.filter(g => g.type === 'digital');
      }

      // Filtre par statut
      if (this.filterStatus) {
        games = games.filter(g => g.status === this.filterStatus);
      }

      return games;
    }
  },
  async mounted() {
    await this.loadCollection();
    
    // Écouter les événements d'ajout de jeu via eventBus
    eventBus.$on('game-added', this.onGameAdded);
  },
  // Rafraîchir la collection quand on revient sur cette page (après ajout d'un jeu)
  async activated() {
    console.log('🔄 CollectionPage activée, rafraîchissement...');
    await this.loadCollection();
  },
  beforeDestroy() {
    // Nettoyer les listeners
    eventBus.$off('game-added', this.onGameAdded);
  },
  methods: {
    async onGameAdded() {
      console.log('🎉 CollectionPage: Jeu ajouté détecté, rafraîchissement...');
      await this.loadCollection();
    },
    async loadCollection() {
      this.loading = true;
      this.error = null;
      
      try {
        console.log('🎮 Chargement de MA collection (backend uniquement)...');
        
        // Récupérer en parallèle :
        // - MA collection backend (uniquement mes jeux)
        // - base de jeux backend (pour les détails)
        // - tous les avis (pour calculer une note moyenne par jeu)
        const [collection, allGames, allReviews] = await Promise.all([
          api.getMyCollection(),
          api.getGames(),
          api.getReviews().catch(() => [])
        ]);
        
        console.log('✅ Ma collection backend:', collection.length, 'jeux');
        console.log('✅ Base de jeux backend:', allGames.length, 'jeux disponibles');
        console.log('✅ Avis récupérés:', Array.isArray(allReviews) ? allReviews.length : 0);
        
        // Créer une map pour un accès rapide aux détails des jeux backend
        const gamesMap = new Map();
        allGames.forEach(game => {
          const id = game.gameId || game.GameId;
          gamesMap.set(id, game);
        });

        // Créer une map GameId -> { moyenne des notes, nbAvis } à partir des avis
        const notesMap = new Map();
        if (Array.isArray(allReviews)) {
          allReviews.forEach(r => {
            const gameId = r.gameId || r.GameId;
            const note = r.note || r.Note || 0;
            if (!gameId || !note) return;
            if (!notesMap.has(gameId)) {
              notesMap.set(gameId, { sum: 0, count: 0 });
            }
            const entry = notesMap.get(gameId);
            entry.sum += note;
            entry.count += 1;
          });
        }
        
        // Mapper MA collection backend vers le format d'affichage
        this.allGames = collection
          .map(userGame => {
            // Normaliser l'ID du jeu (peut être gameId ou GameId)
            const gameId = userGame.gameId || userGame.GameId;
            const gameDetails = gamesMap.get(gameId);
            
            if (!gameDetails) {
              console.warn('⚠️ Jeu non trouvé dans base backend - gameId:', gameId, 'userGame:', userGame);
              console.warn('📋 Clés disponibles dans gamesMap (5 premiers):', Array.from(gamesMap.keys()).slice(0, 5));
              return null;
            }
            
            // Calculer la note à afficher :
            // - d'abord la note perso (UserGame.NotePerso) si elle existe
            // - sinon la moyenne des avis du jeu s'il y en a
            let displayNote = userGame.notePerso || userGame.NotePerso;
            const noteEntry = notesMap.get(gameId);
            if ((displayNote === null || displayNote === undefined) && noteEntry && noteEntry.count > 0) {
              displayNote = Number((noteEntry.sum / noteEntry.count).toFixed(1));
            }

            // Mapper le format depuis le backend (Physique/Numérique) vers le format frontend (physical/digital)
            let type = 'physical';
            const formatValue = userGame.formatPossession || userGame.FormatPossession;
            if (formatValue === 'Numérique') {
              type = 'digital';
            }

            // Mapper le statut depuis le backend
            let status = userGame.statut || userGame.Statut || 'backlog';

            return {
              id: gameId,
              userGameId: userGame.userGameId || userGame.UserGameId,
              title: gameDetails.titre || gameDetails.Titre,
              platform: gameDetails.plateforme || gameDetails.Plateforme,
              year: gameDetails.anneeSortie || gameDetails.AnneeSortie,
              rarity: gameDetails.rarete || gameDetails.Rarete,
              imageUrl: gameDetails.imageUrl || gameDetails.ImageUrl,
              icon: this.getPlatformIcon(gameDetails.plateforme || gameDetails.Plateforme),
              type: type,
              status: status,
              note: displayNote,
              dateAdded: userGame.dateAjout || userGame.DateAjout
            };
          })
          .filter(game => game !== null);
        
        console.log('✅ Collection totale chargée:', this.allGames.length, 'jeux affichés (MA collection backend uniquement)');
        if (this.allGames.length > 0) {
          console.log('📋 Premier jeu de la collection:', this.allGames[0]);
        }
        
      } catch (error) {
        console.error('❌ Erreur chargement collection:', error);
        this.error = 'Impossible de charger ta collection';
        this.allGames = [];
      } finally {
        this.loading = false;
      }
    },
    getPlatformIcon(platform) {
      const icons = {
        'PlayStation': '🎮',
        'Xbox': '🎮',
        'Nintendo': '🎮',
        'PC': '💻',
        'Switch': '🎮',
        'PS5': '🎮',
        'PS4': '🎮',
        'Xbox Series': '🎮'
      };
      return icons[platform] || '🎮';
    },
    getStatusLabel(status) {
      const labels = {
        'backlog': '📚 Backlog',
        'playing': '🎯 En cours',
        'completed': '✅ Terminé'
      };
      return labels[status] || labels['backlog'];
    },
    selectGame(game) {
      // Navigation vers la page de détails du jeu
      console.log('🎮 Navigation vers:', game.title);
      
      // Créer un objet jeu compatible avec GameDetailsPage
      const gameForDetails = {
        gameId: game.id,
        titre: game.title,
        plateforme: game.platform,
        anneeSortie: game.year,
        rarete: game.rarity,
        imageUrl: game.imageUrl
      };
      
      // Stocker le jeu sélectionné
      this.$root.selectedGame = gameForDetails;
      
      // Naviguer vers la page de détails
      if (this.goToTab) {
        this.goToTab('game-details');
      }
    },
    async showGameActions(game) {
      const options = {
        title: game.title,
        message: 'Que veux-tu faire ?',
        cancelButtonText: 'Annuler',
        actions: ['Changer le statut', 'Changer le type', 'Modifier la note', 'Supprimer de la collection']
      };

      const result = await action(options);
      
      if (result === 'Changer le statut') {
        this.editGameStatus(game);
      } else if (result === 'Changer le type') {
        this.editGameType(game);
      } else if (result === 'Modifier la note') {
        this.editGameNote(game);
      } else if (result === 'Supprimer de la collection') {
        this.removeFromCollection(game);
      }
    },
    async editGameStatus(game) {
      const options = {
        title: 'Changer le statut',
        message: game.title,
        cancelButtonText: 'Annuler',
        actions: ['📚 Backlog', '🎯 En cours', '✅ Terminé']
      };

      const result = await action(options);
      
      if (result === 'Annuler' || !result) {
        return;
      }

      let newStatus = null;
      if (result === '📚 Backlog') {
        newStatus = 'backlog';
      } else if (result === '🎯 En cours') {
        newStatus = 'playing';
      } else if (result === '✅ Terminé') {
        newStatus = 'completed';
      }

      try {
        // Mise à jour immédiate dans l'UI
        game.status = newStatus;

        // Sauvegarde dans le backend
        await api.updateCollectionGame(game.userGameId, { statut: newStatus });

        // Recharger la collection pour être sûr que tout est bien synchronisé
        await this.loadCollection();
      } catch (error) {
        console.error('❌ Erreur mise à jour statut:', error);
      }
    },
    async editGameType(game) {
      const options = {
        title: 'Type de possession',
        message: game.title,
        cancelButtonText: 'Annuler',
        actions: ['📀 Physique', '💾 Digital']
      };

      const result = await action(options);
      
      if (result === 'Annuler' || !result) {
        return;
      }

      let newFormat = null;
      let newType = null;
      if (result === '📀 Physique') {
        newFormat = 'Physique';
        newType = 'physical';
      } else if (result === '💾 Digital') {
        newFormat = 'Numérique';
        newType = 'digital';
      }

      try {
        // Mise à jour immédiate dans l'UI
        game.type = newType;

        // Sauvegarde dans le backend
        await api.updateCollectionGame(game.userGameId, { formatPossession: newFormat });

        // Recharger la collection pour être sûr que tout est bien synchronisé
        await this.loadCollection();
      } catch (error) {
        console.error('❌ Erreur mise à jour type:', error);
      }
    },
    async editGameNote(game) {
      const options = {
        title: 'Donner une note',
        message: game.title,
        cancelButtonText: 'Annuler',
        actions: ['⭐ 1/5', '⭐ 2/5', '⭐ 3/5', '⭐ 4/5', '⭐ 5/5', 'Retirer la note']
      };

      const result = await action(options);
      
      if (result === 'Annuler' || !result) {
        return;
      }

      let newNote = null;
      if (result === '⭐ 1/5') newNote = 1;
      else if (result === '⭐ 2/5') newNote = 2;
      else if (result === '⭐ 3/5') newNote = 3;
      else if (result === '⭐ 4/5') newNote = 4;
      else if (result === '⭐ 5/5') newNote = 5;

      try {
        // Mettre à jour localement pour un retour visuel instantané
        game.note = newNote;

        // Sauvegarder dans le backend (NotePerso)
        await api.updateCollectionNote(game.id, newNote);

        // Recharger la collection pour être sûr que tout est bien synchronisé
        await this.loadCollection();
      } catch (error) {
        console.error('❌ Erreur mise à jour note:', error);
      }
    },
    async removeFromCollection(game) {
      const result = await confirm({
        title: 'Supprimer de la collection',
        message: `Veux-tu vraiment supprimer "${game.title}" de ta collection ?`,
        okButtonText: 'Supprimer',
        cancelButtonText: 'Annuler'
      });

      if (result) {
        try {
          console.log('🗑️ Suppression du jeu:', game.id);
          
          // Appeler l'API pour supprimer de la vraie collection
          // L'API utilise automatiquement l'utilisateur connecté
          const userId = authStore.user.userId;
          await api.removeFromCollection(userId, game.id);
          
          console.log('✅ Jeu supprimé de la collection');
          
          // Rafraîchir la collection depuis le backend
          await this.loadCollection();
          
        } catch (error) {
          console.error('❌ Erreur suppression:', error);
          await confirm({
            title: '❌ Erreur',
            message: 'Impossible de supprimer le jeu de ta collection',
            okButtonText: 'OK'
          });
        }
      }
    }
  }
};
</script>

<style scoped>
/* Collection avec actions fonctionnelles v2.0 */
.collection-scroll {
  background-color: #020617;
}

.screen {
  padding: 0;
  background-color: #020617;
  min-height: 100%;
}

/* ===== HEADER SECTION ===== */
.header-section {
  padding: 24 24 28 24;
  background: linear-gradient(180deg, #0f172a 0%, #020617 100%);
  border-bottom-width: 1;
  border-bottom-color: #1e293b;
}

.header-row {
  margin-bottom: 20;
}

.page-title {
  font-size: 32;
  font-weight: 800;
  color: #f8fafc;
  margin-bottom: 4;
}

.page-subtitle {
  font-size: 14;
  color: #94a3b8;
}

.header-icon-badge {
  width: 56;
  height: 56;
  border-radius: 28;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  align-items: center;
  justify-content: center;
}

.header-emoji {
  font-size: 30;
}

.stats-cards {
  row-gap: 14;
  column-gap: 14;
}

.stat-card {
  padding: 18;
  border-radius: 16;
  align-items: center;
  border-width: 1;
}

.stat-primary {
  background-color: rgba(99, 102, 241, 0.1);
  border-color: #6366f1;
}

.stat-secondary {
  background-color: rgba(34, 197, 94, 0.1);
  border-color: #22c55e;
}

.stat-accent {
  background-color: rgba(139, 92, 246, 0.1);
  border-color: #8b5cf6;
}

.stat-success {
  background-color: rgba(59, 130, 246, 0.1);
  border-color: #3b82f6;
}

.stat-card-number {
  font-size: 30;
  font-weight: 800;
  color: #f8fafc;
  margin-bottom: 4;
}

.stat-card-emoji {
  font-size: 22;
  margin-bottom: 4;
  text-align: center;
}

.stat-card-label {
  font-size: 12;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5;
}

/* ===== FILTERS SECTION ===== */
.filters-section {
  padding: 0 24 36 24;
}

.section-subtitle {
  font-size: 18;
  font-weight: 700;
  color: #f8fafc;
  margin-bottom: 20;
}

.filter-group {
  column-gap: 12;
  margin-bottom: 16;
}

.filter-btn {
  background-color: #0f172a;
  color: #f8fafc;
  font-size: 14;
  font-weight: 600;
  border-radius: 12;
  padding: 16;
  border-width: 1;
  border-color: #1e293b;
}

.filter-btn-small {
  background-color: #0f172a;
  color: #f8fafc;
  font-size: 13;
  font-weight: 600;
  border-radius: 10;
  padding: 14;
  border-width: 1;
  border-color: #1e293b;
}

.filter-btn-active {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: #ffffff;
  border-color: #6366f1;
}

/* ===== GAMES SECTION ===== */
.games-section {
  padding: 0 24 32 24;
}

.section-header {
  margin-bottom: 24;
  align-items: center;
}

.btn-add {
  background-color: #6366f1;
  color: #ffffff;
  font-size: 14;
  font-weight: 700;
  border-radius: 999;
  padding: 12 20;
}

/* Empty state */
.empty-state {
  padding: 48 24;
  align-items: center;
}

.empty-emoji {
  font-size: 48;
  margin-bottom: 16;
}

.empty-title {
  font-size: 18;
  font-weight: 700;
  color: #f8fafc;
  margin-bottom: 8;
}

.empty-text {
  font-size: 14;
  color: #94a3b8;
  text-align: center;
}

/* Game cards */
.game-card {
  background-color: #0f172a;
  border-radius: 16;
  padding: 24;
  margin-bottom: 20;
  border-width: 1;
  border-color: #1e293b;
}

.game-card-icon {
  font-size: 40;
  margin-right: 20;
  vertical-align: top;
}

.game-card-title {
  font-size: 18;
  font-weight: 700;
  color: #f8fafc;
  margin-bottom: 12;
}

.game-card-meta {
  margin-bottom: 12;
  horizontal-align: left;
}

.game-card-platform {
  font-size: 14;
  color: #94a3b8;
}

.game-card-separator {
  font-size: 14;
  color: #475569;
  margin: 0 6;
}

.game-card-type {
  font-size: 14;
  color: #94a3b8;
}

.game-card-status-row {
  horizontal-align: left;
}

.game-card-status {
  font-size: 13;
  font-weight: 700;
  padding: 8 14;
  border-radius: 10;
  margin-right: 10;
}

.status-backlog {
  background-color: rgba(148, 163, 184, 0.2);
  color: #cbd5e1;
}

.status-playing {
  background-color: rgba(59, 130, 246, 0.2);
  color: #60a5fa;
}

.status-completed {
  background-color: rgba(34, 197, 94, 0.2);
  color: #4ade80;
}

.game-card-note {
  font-size: 14;
  font-weight: 700;
  color: #fbbf24;
}

.game-card-actions {
  vertical-align: center;
  horizontal-align: center;
}

.game-card-menu {
  font-size: 24;
  color: #64748b;
  padding: 8;
}

/* ===== LOADING & ERROR STATES ===== */
.loading-state {
  padding: 60 24;
  align-items: center;
}

.loading-emoji {
  font-size: 60;
  margin-bottom: 20;
}

.loading-text {
  font-size: 16;
  color: #f8fafc;
}

.error-state {
  padding: 60 24;
  align-items: center;
}

.error-emoji {
  font-size: 60;
  margin-bottom: 20;
}

.error-text {
  font-size: 16;
  color: #f87171;
  text-align: center;
  margin-bottom: 24;
}

.btn-retry {
  background-color: #6366f1;
  color: #ffffff;
  font-size: 15;
  font-weight: 700;
  border-radius: 12;
  padding: 16 28;
}
</style>
