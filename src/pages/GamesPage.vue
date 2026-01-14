<template>
  <ScrollView class="games-scroll">
    <StackLayout class="screen">
      <!-- HERO SECTION -->
      <StackLayout class="hero-section">
        <GridLayout columns="*, auto" class="hero-header">
          <StackLayout col="0">
            <Label text="Ajouter des jeux" class="page-title" />
            <Label
              text="Choisis ta méthode : recherche dans RAWG ou ajout manuel."
              class="page-subtitle"
              textWrap="true"
            />
          </StackLayout>
          <StackLayout col="1" class="hero-icon-badge">
            <Label text="🎮" class="hero-emoji" />
          </StackLayout>
        </GridLayout>
      </StackLayout>

      <!-- TABS SWITCHER -->
      <StackLayout class="tabs-section">
        <GridLayout columns="*, *" class="tabs-container">
          <Button
            col="0"
            :text="'🌐 API RAWG'"
            :class="['tab-button', activeMode === 'rawg' ? 'tab-active' : 'tab-inactive']"
            @tap="switchMode('rawg')"
          />
          <Button
            col="1"
            :text="'✏️ Ajout manuel'"
            :class="['tab-button', activeMode === 'manual' ? 'tab-active' : 'tab-inactive']"
            @tap="switchMode('manual')"
          />
        </GridLayout>
      </StackLayout>

      <!-- MODE API RAWG -->
      <StackLayout v-if="activeMode === 'rawg'" class="mode-content">
        <!-- ZONE RECHERCHE -->
        <StackLayout class="search-section">
          <Label text="🔍 Recherche un jeu" class="section-title" />
          <StackLayout class="search-card">
            <TextField
              v-model="searchQuery"
              hint="Zelda, Mario, FIFA..."
              placeholderColor="#9ca3af"
              class="search-input"
              @returnPress="onSearchSubmit"
            />
            <Button
              text="Rechercher"
              class="btn-search"
              @tap="onSearchSubmit"
              :isEnabled="!loading && searchQuery.trim().length >= 2"
            />
            <Label
              text="Astuce : commence par un mot-clé court, puis affine."
              class="search-hint"
              textWrap="true"
            />
          </StackLayout>
        </StackLayout>

        <!-- RÉSULTATS RECHERCHE API PUBLIQUE -->
        <StackLayout class="results-section">
          <GridLayout columns="*, auto" class="section-header">
            <Label col="0" text="🌐 Résultats RAWG" class="section-title" />
            <Label
              v-if="remoteResults.length > 0"
              col="1"
              :text="remoteResults.length + ' jeux'"
              class="section-count"
            />
          </GridLayout>

          <!-- Loading -->
          <StackLayout v-if="loading" class="loading-state">
            <Label text="🔄" class="loading-emoji" />
            <Label text="Recherche des jeux en ligne..." class="loading-text" />
          </StackLayout>

          <!-- Erreur -->
          <StackLayout v-else-if="error" class="error-state">
            <Label text="❌" class="error-emoji" />
            <Label :text="error" class="error-text" textWrap="true" />
            <Button text="Réessayer" class="btn-retry" @tap="onSearchSubmit" />
          </StackLayout>

          <!-- Liste résultats -->
          <StackLayout v-else>
            <StackLayout
              v-for="(game, index) in remoteResults"
              :key="game.externalId || index"
              class="game-card"
            >
              <GridLayout columns="auto, *" class="game-card-content">
                <StackLayout col="0" class="game-icon-container">
                  <Label :text="getPlatformIcon(game.platform)" class="game-icon" />
                </StackLayout>
                <StackLayout col="1" class="game-info">
                  <Label :text="game.title" class="game-title" textWrap="true" />
                  <Label
                    :text="game.platform || 'Multi'"
                    class="game-platform"
                    textWrap="true"
                  />
                  <Label
                    text="Source : API RAWG"
                    class="game-badge"
                  />
                </StackLayout>
              </GridLayout>

              <GridLayout columns="*, auto" class="game-actions">
                <Button
                  col="0"
                  text="➕ Ajouter à ma collection"
                  class="btn-add-game"
                  @tap="addPublicGameToCollection(game)"
                />
                <Button
                  col="1"
                  text="Infos"
                  class="btn-view-details"
                  @tap="showGameInfo(game)"
                />
              </GridLayout>
            </StackLayout>

            <StackLayout
              v-if="!loading && !error && remoteResults.length === 0 && searchPerformed"
              class="empty-state"
            >
              <Label text="🔍" class="empty-emoji" />
              <Label text="Aucun jeu trouvé pour cette recherche." class="empty-title" />
              <Label
                text="Essaye un autre titre ou un mot-clé plus court."
                class="empty-subtitle"
                textWrap="true"
              />
            </StackLayout>

            <StackLayout
              v-if="!loading && !error && remoteResults.length === 0 && !searchPerformed"
              class="empty-state"
            >
              <Label text="🌐" class="empty-emoji" />
              <Label text="Recherche un jeu dans l'API RAWG" class="empty-title" />
              <Label
                text="Tape un mot-clé dans le champ de recherche ci-dessus pour commencer."
                class="empty-subtitle"
                textWrap="true"
              />
            </StackLayout>
          </StackLayout>
        </StackLayout>
      </StackLayout>

      <!-- MODE AJOUT MANUEL -->
      <StackLayout v-if="activeMode === 'manual'" class="mode-content">
        <StackLayout class="manual-section">
          <Label text="✏️ Ajout manuel" class="section-title" />
          <Label
            text="Crée un jeu personnalisé et ajoute-le directement à ta collection."
            class="section-subtitle"
            textWrap="true"
          />
          <StackLayout class="manual-card">
            <!-- Titre -->
            <Label text="Titre du jeu *" class="manual-label" />
            <TextField
              v-model="manualTitle"
              hint="Ex : The Legend of Zelda"
              placeholderColor="#9ca3af"
              class="manual-input"
            />

            <!-- Plateforme -->
            <Label text="Plateforme *" class="manual-label" />
            <GridLayout columns="*, *, *" class="chips-grid">
              <Button
                col="0"
                text="Nintendo"
                :class="['chip-button', manualPlatform === 'Nintendo' ? 'chip-active' : 'chip-inactive']"
                @tap="manualPlatform = 'Nintendo'"
              />
              <Button
                col="1"
                text="PlayStation"
                :class="['chip-button', manualPlatform === 'PlayStation' ? 'chip-active' : 'chip-inactive']"
                @tap="manualPlatform = 'PlayStation'"
              />
              <Button
                col="2"
                text="Xbox / PC"
                :class="['chip-button', manualPlatform === 'Xbox / PC' ? 'chip-active' : 'chip-inactive']"
                @tap="manualPlatform = 'Xbox / PC'"
              />
            </GridLayout>

            <!-- Format -->
            <Label text="Format *" class="manual-label" />
            <GridLayout columns="*, *" class="chips-grid">
              <Button
                col="0"
                text="📀 Physique"
                :class="['chip-button', manualFormat === 'Physique' ? 'chip-active' : 'chip-inactive']"
                @tap="manualFormat = 'Physique'"
              />
              <Button
                col="1"
                text="💾 Numérique"
                :class="['chip-button', manualFormat === 'Numérique' ? 'chip-active' : 'chip-inactive']"
                @tap="manualFormat = 'Numérique'"
              />
            </GridLayout>

            <!-- Année -->
            <Label text="Année de sortie (optionnel)" class="manual-label" />
            <TextField
              v-model="manualYear"
              hint="Ex : 1998"
              placeholderColor="#9ca3af"
              keyboardType="number"
              class="manual-input"
            />

            <!-- Erreur -->
            <Label
              v-if="manualError"
              :text="manualError"
              class="manual-error"
              textWrap="true"
            />

            <!-- Bouton principal -->
            <Button
              text="✨ Créer le jeu et l'ajouter à ma collection"
              class="btn-manual-add"
              @tap="addManualGame"
              :isEnabled="!manualLoading"
            />
          </StackLayout>
        </StackLayout>
      </StackLayout>

      <!-- Footer spacer -->
      <StackLayout class="footer-spacer" />
    </StackLayout>
  </ScrollView>
</template>

<script>
import { action, alert } from '@nativescript/core';
import { publicGamesApi } from '../services/publicGamesApi';
import { api } from '../services/api';

export default {
  props: ['goToTab'],
  data() {
    return {
      activeMode: 'rawg', // 'rawg' ou 'manual'
      searchQuery: '',
      loading: false,
      error: '',
      remoteResults: [],
      searchPerformed: false,
      // Formulaire d'ajout manuel
      manualTitle: '',
      manualPlatform: '',
      manualFormat: '',
      manualYear: '',
      manualError: '',
      manualLoading: false
    };
  },
  methods: {
    switchMode(mode) {
      this.activeMode = mode;
      // Reset des erreurs quand on change de mode
      this.error = '';
      this.manualError = '';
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
        'Xbox Series': '🎮',
        'Multi': '🎮'
      };
      return icons[platform] || '🎮';
    },
    async onSearchSubmit() {
      if (!this.searchQuery || this.searchQuery.trim().length < 2) {
        this.error = 'Tape au moins 2 caractères pour rechercher un jeu.';
        return;
      }

      this.loading = true;
      this.error = '';
      this.searchPerformed = true;
      this.remoteResults = [];

      try {
        console.log('🔍 Recherche RAWG:', this.searchQuery);
        const results = await publicGamesApi.searchGames(this.searchQuery);
        console.log('✅ Résultats reçus:', results);
        this.remoteResults = results || [];
        console.log('🌐 Jeux trouvés via API publique:', this.remoteResults.length);
        
        if (this.remoteResults.length === 0) {
          console.log('⚠️ Aucun résultat trouvé');
        }
      } catch (e) {
        console.error('❌ Erreur API publique:', e);
        this.error = e.message || "Impossible de contacter l'API publique.";
      } finally {
        this.loading = false;
      }
    },

    async addPublicGameToCollection(publicGame) {
      try {
        const choice = await action({
          title: 'Ajouter à ma collection',
          message: publicGame.title,
          cancelButtonText: 'Annuler',
          actions: ['💿 Physique', '💾 Numérique']
        });

        if (!choice || choice === 'Annuler') {
          return;
        }

        const format =
          choice.indexOf('Physique') !== -1 ? 'Physique' : 'Numérique';

        // 1) Vérifier si le jeu existe déjà dans le catalogue backend (par titre + plateforme)
        let backendGameId = null;
        try {
          const backendGames = await api.getGames();
          const lowerTitle = (publicGame.title || '').toLowerCase();
          const lowerPlatform = (publicGame.platform || 'PC').toLowerCase();

          const existing = backendGames.find(g => {
            const t = (g.titre || g.Titre || '').toLowerCase();
            const p = (g.plateforme || g.Plateforme || '').toLowerCase();
            return t === lowerTitle && p === lowerPlatform;
          });

          if (existing) {
            backendGameId = existing.gameId || existing.GameId;
          }
        } catch (e) {
          console.warn('⚠️ Impossible de vérifier les jeux existants, on créera un nouveau jeu.', e);
        }

        // 2) Créer le jeu dans le backend si nécessaire
        if (!backendGameId) {
          const created = await api.createGame({
            titre: publicGame.title,
            plateforme: publicGame.platform || 'PC',
            anneeSortie: 0,
            imageUrl: publicGame.thumb || null,
            rarete: 'Commun'
          });

          backendGameId = created.gameId || created.GameId;
        }

        if (!backendGameId) {
          throw new Error("Impossible de récupérer l'ID du jeu créé dans le backend.");
        }

        // 3) Ajouter à la collection backend avec le format choisi
        await api.addToCollection(backendGameId, null, 'backlog', format);

        await alert({
          title: '✅ Ajouté à ta collection !',
          message: `"${publicGame.title}" a été ajouté à ta collection.\n\nFormat : ${format}\nSource : API publique RAWG ➜ Jeu créé dans le backend.`,
          okButtonText: 'Super !'
        });
      } catch (e) {
        console.error('❌ Erreur ajout à la collection:', e);
        await alert({
          title: '❌ Erreur',
          message: e.message || "Impossible d'ajouter ce jeu à ta collection.",
          okButtonText: 'OK'
        });
      }
    },

    showGameInfo(game) {
      console.log('🎮 Navigation vers détails (depuis Jeux):', game.title || game.titre);

      // Préparer un objet jeu compatible avec GameDetailsPage
      const gameForDetails = {
        gameId: game.gameId || game.GameId || null,
        titre: game.titre || game.title,
        plateforme: game.plateforme || game.platform,
        anneeSortie: game.anneeSortie || game.AnneeSortie || null,
        rarete: game.rarete || game.rarity || null,
        imageUrl: game.imageUrl || game.thumb || null,
        externalId: game.externalId || null
      };

      this.$root.selectedGame = gameForDetails;

      if (this.goToTab) {
        this.goToTab('game-details');
      }
    },

    async addManualGame() {
      if (!this.manualTitle || !this.manualTitle.trim()) {
        this.manualError = 'Indique au moins un titre.';
        return;
      }
      if (!this.manualPlatform) {
        this.manualError = 'Choisis une plateforme.';
        return;
      }
      if (!this.manualFormat) {
        this.manualError = 'Précise si le jeu est Physique ou Numérique.';
        return;
      }

      this.manualLoading = true;
      this.manualError = '';

      try {
        const year = parseInt(this.manualYear, 10);
        const safeYear = isNaN(year) ? 0 : year;

        // 1) Créer le jeu dans le backend
        const created = await api.createGame({
          titre: this.manualTitle.trim(),
          plateforme: this.manualPlatform,
          anneeSortie: safeYear,
          imageUrl: null,
          rarete: 'Commun'
        });

        const backendGameId = created.gameId || created.GameId;

        if (!backendGameId) {
          throw new Error("Impossible de récupérer l'ID du jeu créé.");
        }

        // 2) Ajouter à la collection backend avec le format choisi
        await api.addToCollection(backendGameId, null, 'backlog', this.manualFormat);

        console.log('✅ Jeu manuel créé et ajouté:', this.manualTitle);
        
        // 3) Notifier les autres pages
        this.notifyGameAdded();

        await alert({
          title: '✅ Jeu créé et ajouté !',
          message: `"${this.manualTitle}" a été créé et ajouté à ta collection.\n\nPlateforme : ${this.manualPlatform}\nFormat : ${this.manualFormat}${safeYear > 0 ? `\nAnnée : ${safeYear}` : ''}\n\n💡 Va dans Collection ou Accueil pour le voir !`,
          okButtonText: 'Super !'
        });

        // Reset du formulaire
        this.manualTitle = '';
        this.manualPlatform = '';
        this.manualFormat = '';
        this.manualYear = '';
        this.manualError = '';

      } catch (e) {
        console.error('❌ Erreur ajout manuel:', e);
        this.manualError = e.message || "Impossible de créer le jeu.";
      } finally {
        this.manualLoading = false;
      }
    },
    
    // Méthode pour forcer le rafraîchissement des autres pages
    notifyGameAdded() {
      console.log('📢 Notification: nouveau jeu ajouté');
      // Émettre un événement global pour notifier les autres pages
      import('~/services/eventBus').then(({ eventBus }) => {
        eventBus.$emit('game-added');
      });
    }
  },
  mounted() {
    console.log('🎮 GamesPage montée');
  },
  activated() {
    console.log('🔄 GamesPage activée');
  }
};
</script>

<style scoped>
/* ===== SCROLL & SCREEN ===== */
.games-scroll {
  background-color: #020617;
}

.screen {
  padding: 0;
  background-color: #020617;
  min-height: 100%;
}

/* ===== HERO SECTION ===== */
.hero-section {
  padding: 24 24 32 24;
  background: linear-gradient(180deg, #0f172a 0%, #020617 100%);
  border-bottom-width: 1;
  border-bottom-color: #1e293b;
}

.hero-header {
  margin-bottom: 0;
}

.page-title {
  font-size: 32;
  font-weight: 800;
  color: #f8fafc;
  margin-bottom: 8;
}

.page-subtitle {
  font-size: 15;
  color: #94a3b8;
  margin-bottom: 0;
}

.hero-icon-badge {
  width: 60;
  height: 60;
  border-radius: 30;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  align-items: center;
  justify-content: center;
}

.hero-emoji {
  font-size: 32;
}

/* ===== TABS SWITCHER ===== */
.tabs-section {
  padding: 20 24;
  background-color: #020617;
}

.tabs-container {
  column-gap: 12;
}

.tab-button {
  font-size: 16;
  font-weight: 700;
  padding: 16;
  border-radius: 16;
  border-width: 2;
  text-align: center;
}

.tab-active {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: #ffffff;
  border-color: #6366f1;
}

.tab-inactive {
  background-color: #0f172a;
  color: #94a3b8;
  border-color: #1e293b;
}

/* ===== MODE CONTENT ===== */
.mode-content {
  padding: 0;
}

/* ===== SEARCH SECTION ===== */
.search-section {
  padding: 0 24 32 24;
}

.section-title {
  font-size: 20;
  font-weight: 800;
  color: #f8fafc;
  margin-bottom: 16;
}

.section-subtitle {
  font-size: 14;
  color: #94a3b8;
  margin-bottom: 20;
}

.search-card {
  background-color: #0f172a;
  border-radius: 16;
  padding: 24;
  border-width: 1;
  border-color: #1e293b;
}

.search-input {
  background-color: #1e293b;
  color: #f8fafc;
  padding: 16;
  border-radius: 12;
  font-size: 16;
  border-width: 1;
  border-color: #334155;
  margin-bottom: 16;
}

.btn-search {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: #ffffff;
  padding: 16;
  border-radius: 12;
  font-size: 16;
  font-weight: 700;
  border-width: 0;
  margin-bottom: 12;
}

.search-hint {
  font-size: 12;
  color: #64748b;
  text-align: center;
}

/* ===== RESULTS SECTION ===== */
.results-section {
  padding: 0 24 32 24;
}

.section-header {
  margin-bottom: 20;
  align-items: center;
}

.section-count {
  font-size: 14;
  font-weight: 700;
  color: #6366f1;
  padding: 6 12;
  background-color: rgba(99, 102, 241, 0.15);
  border-radius: 999;
}

/* ===== LOADING / ERROR / EMPTY STATES ===== */
.loading-state,
.error-state,
.empty-state {
  padding: 60 20;
  text-align: center;
  background-color: #0f172a;
  border-radius: 16;
  border-width: 1;
  border-color: #1e293b;
}

.loading-emoji,
.error-emoji,
.empty-emoji {
  font-size: 60;
  text-align: center;
  margin-bottom: 20;
}

.loading-text,
.empty-title {
  font-size: 18;
  font-weight: 700;
  color: #f8fafc;
  text-align: center;
  margin-bottom: 8;
}

.error-text,
.empty-subtitle {
  font-size: 14;
  color: #94a3b8;
  text-align: center;
  margin-bottom: 20;
}

.btn-retry {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: #ffffff;
  padding: 12 24;
  border-radius: 12;
  font-weight: 700;
}

/* ===== GAME CARDS ===== */
.game-card {
  background-color: #0f172a;
  border-radius: 16;
  padding: 24;
  margin-bottom: 20;
  border-width: 1;
  border-color: #1e293b;
}

.game-card-content {
  margin-bottom: 16;
}

.game-icon-container {
  width: 60;
  height: 60;
  background-color: #1e293b;
  border-radius: 12;
  align-items: center;
  justify-content: center;
  margin-right: 16;
}

.game-icon {
  font-size: 32;
  text-align: center;
}

.game-info {
  vertical-align: middle;
}

.game-title {
  font-size: 18;
  font-weight: 700;
  color: #f8fafc;
  margin-bottom: 8;
}

.game-platform {
  font-size: 14;
  color: #94a3b8;
  margin-bottom: 6;
}

.game-badge {
  font-size: 12;
  color: #6366f1;
  font-weight: 600;
}

.game-actions {
  margin-top: 12;
}

.btn-add-game {
  background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
  color: #ffffff;
  padding: 14;
  border-radius: 12;
  font-weight: 700;
  font-size: 14;
  margin-right: 8;
  border-width: 0;
}

.btn-view-details {
  background-color: #1e293b;
  color: #94a3b8;
  padding: 14;
  border-radius: 12;
  font-size: 14;
  font-weight: 600;
  width: 80;
  border-width: 1;
  border-color: #334155;
}

/* ===== MANUAL SECTION ===== */
.manual-section {
  padding: 0 24 32 24;
}

.manual-card {
  background-color: #0f172a;
  border-radius: 16;
  padding: 24;
  border-width: 1;
  border-color: #1e293b;
}

.manual-label {
  font-size: 14;
  font-weight: 700;
  color: #f8fafc;
  margin-bottom: 8;
  margin-top: 16;
}

.manual-label:first-child {
  margin-top: 0;
}

.manual-input {
  background-color: #1e293b;
  color: #f8fafc;
  padding: 16;
  border-radius: 12;
  font-size: 16;
  border-width: 1;
  border-color: #334155;
  margin-bottom: 4;
}

.chips-grid {
  column-gap: 12;
  row-gap: 12;
  margin-bottom: 4;
}

.chip-button {
  font-size: 14;
  font-weight: 600;
  padding: 14;
  border-radius: 12;
  border-width: 2;
  text-align: center;
}

.chip-active {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: #ffffff;
  border-color: #6366f1;
}

.chip-inactive {
  background-color: #1e293b;
  color: #94a3b8;
  border-color: #334155;
}

.manual-error {
  font-size: 14;
  color: #ef4444;
  margin-top: 12;
  margin-bottom: 8;
  padding: 12;
  background-color: rgba(239, 68, 68, 0.1);
  border-radius: 8;
  border-width: 1;
  border-color: #ef4444;
}

.btn-manual-add {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: #ffffff;
  padding: 18;
  border-radius: 12;
  font-size: 16;
  font-weight: 700;
  border-width: 0;
  margin-top: 24;
}

/* ===== FOOTER ===== */
.footer-spacer {
  height: 24;
}
</style>
