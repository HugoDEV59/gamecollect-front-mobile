<template>
  <ScrollView class="add-scroll">
    <StackLayout class="screen">
      <!-- Header -->
      <GridLayout columns="auto, *, auto" class="header">
        <Button col="0" text="← Retour" class="btn-back" @tap="goBack" />
        <Label col="1" text="Ajouter à ma collection" class="header-title" />
      </GridLayout>

      <!-- Search bar -->
      <StackLayout class="search-section">
        <TextField
          v-model="searchQuery"
          class="search-input"
          hint="🔍 Rechercher un jeu..."
          @textChange="onSearchChange"
        />
        <Label
          v-if="!searchQuery && allGames.length > 0"
          :text="'💡 Commence à taper pour rechercher parmi ' + allGames.length + ' jeux'"
          class="search-hint"
          textWrap="true"
        />
      </StackLayout>

      <!-- Liste des jeux disponibles -->
      <StackLayout class="games-list">
        <Label
          :text="totalGamesCount + ' jeux disponibles'"
          class="section-subtitle"
        />

        <!-- Message recherche -->
        <Label
          v-if="searchQuery && displayedGames.length > 0"
          :text="'Affichage de ' + displayedGames.length + ' résultats'"
          class="search-info"
        />

        <!-- État vide -->
        <StackLayout v-if="displayedGames.length === 0 && !isLoading" class="empty-state">
          <Label text="🔍" class="empty-emoji" />
          <Label text="Aucun jeu trouvé" class="empty-title" />
          <Label
            :text="searchQuery ? 'Essaie de modifier ta recherche' : 'Commence à taper pour rechercher un jeu'"
            class="empty-text"
            textWrap="true"
          />
        </StackLayout>

        <!-- Loading -->
        <StackLayout v-if="isLoading" class="loading-state">
          <Label text="⏳" class="loading-emoji" />
          <Label text="Chargement..." class="loading-text" />
        </StackLayout>

        <!-- Liste (limitée pour performance) -->
        <StackLayout
          v-for="game in displayedGames"
          :key="game.id"
          class="game-item"
        >
          <GridLayout columns="auto, *, auto" rows="auto, auto">
            <Label col="0" rowSpan="2" :text="getPlatformIcon(game.platform)" class="game-icon" />
            
            <Label col="1" row="0" :text="game.title" class="game-title" textWrap="true" />
            
            <StackLayout col="1" row="1" orientation="horizontal" class="game-meta">
              <Label :text="game.platform" class="game-platform" />
              <Label text=" • " class="game-separator" />
              <Label :text="game.year" class="game-year" />
            </StackLayout>

            <Button
              col="2"
              rowSpan="2"
              text="+ Ajouter"
              class="btn-add-game"
              @tap="addToCollection(game)"
            />
          </GridLayout>
        </StackLayout>

        <!-- Load more button -->
        <Button
          v-if="hasMoreGames && !isLoading"
          text="Charger plus de jeux"
          class="btn-load-more"
          @tap="loadMoreGames"
        />
      </StackLayout>

      <!-- Success message -->
      <StackLayout v-if="successMessage" class="success-banner">
        <Label :text="successMessage" class="success-text" textWrap="true" />
      </StackLayout>

      <!-- Espaceur -->
      <StackLayout height="80" />
    </StackLayout>
  </ScrollView>
</template>

<script>
import { api } from '../services/api';

export default {
  props: ['goToTab'],
  data() {
    return {
      allGames: [],
      searchQuery: '',
      successMessage: '',
      isLoading: false,
      currentPage: 0,
      pageSize: 20,
      searchTimeout: null
    };
  },
  computed: {
    filteredGames() {
      if (!this.searchQuery) {
        return [];
      }
      const query = this.searchQuery.toLowerCase();
      return this.allGames.filter(g =>
        g.title.toLowerCase().includes(query) ||
        g.platform.toLowerCase().includes(query)
      );
    },
    displayedGames() {
      if (this.searchQuery) {
        // Si recherche active, limiter à 50 résultats pour la performance
        return this.filteredGames.slice(0, 50);
      }
      // Sinon, afficher par pagination
      const start = 0;
      const end = (this.currentPage + 1) * this.pageSize;
      return this.allGames.slice(start, end);
    },
    hasMoreGames() {
      if (this.searchQuery) {
        return false; // Pas de "load more" en mode recherche
      }
      return this.displayedGames.length < this.allGames.length;
    },
    totalGamesCount() {
      if (this.searchQuery) {
        return this.filteredGames.length;
      }
      return this.allGames.length;
    }
  },
  async mounted() {
    await this.loadGames();
  },
  methods: {
    async loadGames() {
      try {
        this.isLoading = true;
        const games = await api.getGames();
        this.allGames = games.map(g => ({
          id: g.gameId || g.GameId,
          title: g.titre || g.Titre,
          platform: g.plateforme || g.Plateforme,
          year: g.anneeSortie || g.AnneeSortie
        }));
        this.isLoading = false;
      } catch (error) {
        console.log('Erreur chargement jeux:', error);
        this.isLoading = false;
      }
    },
    loadMoreGames() {
      this.currentPage++;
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
    addToCollection(game) {
      // TODO: Appeler l'API pour ajouter le jeu à la collection
      // Pour l'instant, on simule
      this.successMessage = `✅ "${game.title}" ajouté à ta collection !`;
      
      setTimeout(() => {
        this.successMessage = '';
      }, 2000);
    },
    onSearchChange() {
      // Debounce pour éviter trop de calculs pendant la frappe
      if (this.searchTimeout) {
        clearTimeout(this.searchTimeout);
      }
      
      this.searchTimeout = setTimeout(() => {
        // Forcer le recalcul après un délai
        this.searchQuery = this.searchQuery;
      }, 300);
    },
    goBack() {
      if (this.goToTab) {
        this.goToTab('collection');
      }
    }
  }
};
</script>

<style scoped>
/* Optimisé pour 500+ jeux - Pagination v2.0 */
.add-scroll {
  background-color: #020617;
}

.screen {
  padding: 0;
  background-color: #020617;
}

/* Header */
.header {
  padding: 40 24 24 24;
  align-items: center;
}

.btn-back {
  background-color: transparent;
  color: #6366f1;
  font-size: 15;
  font-weight: 600;
  padding: 0;
  border-width: 0;
}

.header-title {
  font-size: 18;
  font-weight: 700;
  color: #f8fafc;
  text-align: center;
}

/* Search */
.search-section {
  padding: 0 24 24 24;
}

.search-input {
  background-color: #0f172a;
  color: #f8fafc;
  font-size: 16;
  padding: 16 18;
  border-radius: 12;
  border-width: 1;
  border-color: #1e293b;
  placeholder-color: #64748b;
}

.search-hint {
  font-size: 13;
  color: #64748b;
  margin-top: 12;
  text-align: center;
  font-style: italic;
}

/* Games list */
.games-list {
  padding: 0 24;
}

.section-subtitle {
  font-size: 12;
  font-weight: 700;
  color: #64748b;
  margin-bottom: 20;
  text-transform: uppercase;
  letter-spacing: 1.2;
}

.search-info {
  font-size: 13;
  color: #94a3b8;
  margin-bottom: 16;
  font-style: italic;
}

.loading-state {
  padding: 48 24;
  align-items: center;
}

.loading-emoji {
  font-size: 36;
  margin-bottom: 12;
}

.loading-text {
  font-size: 14;
  color: #94a3b8;
}

.empty-state {
  padding: 48 24;
  align-items: center;
}

.empty-emoji {
  font-size: 48;
  margin-bottom: 16;
}

.empty-title {
  font-size: 16;
  font-weight: 600;
  color: #e5e7eb;
  margin-bottom: 8;
}

.empty-text {
  font-size: 13;
  color: #64748b;
}

.game-item {
  background-color: #0f172a;
  border-radius: 12;
  padding: 18;
  margin-bottom: 14;
  border-width: 1;
  border-color: #1e293b;
}

.game-icon {
  font-size: 32;
  margin-right: 16;
  vertical-align: center;
}

.game-title {
  font-size: 15;
  font-weight: 600;
  color: #f8fafc;
  margin-bottom: 6;
}

.game-meta {
  horizontal-align: left;
}

.game-platform {
  font-size: 13;
  color: #94a3b8;
}

.game-separator {
  font-size: 13;
  color: #475569;
}

.game-year {
  font-size: 13;
  color: #94a3b8;
}

.btn-add-game {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: #ffffff;
  font-size: 13;
  font-weight: 700;
  border-radius: 999;
  padding: 10 18;
  vertical-align: center;
}

.btn-load-more {
  background-color: #0f172a;
  color: #6366f1;
  font-size: 14;
  font-weight: 600;
  border-radius: 12;
  padding: 16;
  margin: 24 0;
  border-width: 1;
  border-color: #6366f1;
}

/* Success banner */
.success-banner {
  position: absolute;
  top: 100;
  left: 24;
  right: 24;
  background-color: rgba(34, 197, 94, 0.95);
  padding: 16;
  border-radius: 12;
  align-items: center;
}

.success-text {
  font-size: 14;
  font-weight: 600;
  color: #ffffff;
  text-align: center;
}
</style>

