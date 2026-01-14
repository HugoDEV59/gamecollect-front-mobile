<template>
  <GridLayout rows="*, auto">
    <ScrollView row="0" class="details-scroll">
      <StackLayout class="screen">
        <!-- HERO SECTION -->
        <StackLayout class="hero-section">
          <Button text="← Retour" class="btn-back-hero" @tap="goBack" />
          
          <StackLayout class="hero-content">
            <StackLayout class="hero-icon-container">
              <Label :text="headerIcon" class="hero-icon" />
            </StackLayout>
            <Label :text="headerTitle" class="hero-title" textWrap="true" />
            <Label :text="headerPlatform" class="hero-platform" />
            
            <StackLayout v-if="isInCollection" class="collection-badge-hero">
              <Label text="✓" class="badge-check" />
              <Label text="Dans ta collection" class="badge-text" />
            </StackLayout>
          </StackLayout>
        </StackLayout>

        <!-- STATS PRINCIPALES -->
        <StackLayout class="section">
          <Label text="📊 Statistiques" class="section-title" />
          <GridLayout columns="*, *, *" class="stats-grid-premium">
            <StackLayout col="0" class="stat-premium">
              <Label :text="getStarsDisplay(stats.avgNote)" class="stat-stars" />
              <Label :text="stats.avgNote !== '—' ? stats.avgNote + '/5' : '—'" class="stat-value-premium" />
              <Label text="Note moy." class="stat-label-premium" />
            </StackLayout>
            <StackLayout col="1" class="stat-premium stat-border-premium">
              <Label :text="stats.totalReviews" class="stat-value-premium" />
              <Label text="Avis" class="stat-label-premium" />
            </StackLayout>
            <StackLayout col="2" class="stat-premium stat-border-premium">
              <Label :text="stats.collections" class="stat-value-premium" />
              <Label text="Collections" class="stat-label-premium" />
            </StackLayout>
          </GridLayout>
        </StackLayout>

        <!-- INFORMATIONS DÉTAILLÉES -->
        <StackLayout class="section">
          <Label text="ℹ️ Informations" class="section-title" />
          <StackLayout class="info-card-premium">
            <GridLayout rows="auto, auto, auto, auto" columns="auto, *" class="info-grid-premium">
              <Label row="0" col="0" text="📅" class="info-emoji" />
              <StackLayout row="0" col="1" class="info-item">
                <Label text="Année de sortie" class="info-label-premium" />
                <Label :text="detailsYear" class="info-value-premium" />
              </StackLayout>
              
              <Label row="1" col="0" text="🎮" class="info-emoji" />
              <StackLayout row="1" col="1" class="info-item">
                <Label text="Plateforme" class="info-label-premium" />
                <Label :text="detailsPlatform" class="info-value-premium" />
              </StackLayout>
              
              <Label row="2" col="0" text="💎" class="info-emoji" />
              <StackLayout row="2" col="1" class="info-item">
                <Label text="Rareté" class="info-label-premium" />
                <Label :text="detailsRarity" :class="['info-value-premium', 'rarity-' + getRarityClass(detailsRarity)]" />
              </StackLayout>
              
              <Label row="3" col="0" text="🆔" class="info-emoji" />
              <StackLayout row="3" col="1" class="info-item">
                <Label text="ID du jeu" class="info-label-premium" />
                <Label :text="detailsId" class="info-value-premium" />
              </StackLayout>
            </GridLayout>
          </StackLayout>
        </StackLayout>

        <!-- BADGE RARETÉ (si rare) -->
        <StackLayout class="section" v-if="detailsRarity && detailsRarity !== 'Commun'">
          <Label text="💎 Rareté" class="section-title" />
          <StackLayout :class="['rarity-card-premium', 'rarity-' + getRarityClass(detailsRarity)]">
            <Label :text="getRarityEmoji(detailsRarity)" class="rarity-emoji-premium" />
            <Label :text="detailsRarity" class="rarity-title-premium" />
            <Label :text="getRarityDescription(detailsRarity)" class="rarity-desc-premium" textWrap="true" />
          </StackLayout>
        </StackLayout>

        <!-- AVIS DE LA COMMUNAUTÉ -->
        <StackLayout class="section" v-if="reviews.length > 0">
          <GridLayout columns="*, auto" class="section-header">
            <Label col="0" text="⭐ Avis de la communauté" class="section-title" />
            <Label col="1" :text="reviews.length" class="section-count" />
          </GridLayout>
          
          <StackLayout
            v-for="(review, index) in reviews.slice(0, 5)"
            :key="index"
            class="review-card-premium"
          >
            <GridLayout columns="auto, *, auto" class="review-header-premium">
              <StackLayout col="0" class="review-avatar">
                <Label :text="(review.username || 'Anonyme')[0].toUpperCase()" class="review-avatar-text" />
              </StackLayout>
              <StackLayout col="1">
                <Label :text="review.username || 'Anonyme'" class="review-username-premium" />
                <Label :text="formatDate(review.datePublication)" class="review-date-premium" />
              </StackLayout>
              <StackLayout col="2" class="review-rating">
                <Label :text="getStars(review.note)" class="review-stars-premium" />
                <Label :text="review.note + '/5'" class="review-note-premium" />
              </StackLayout>
            </GridLayout>
            <Label
              v-if="review.commentaire"
              :text="review.commentaire"
              class="review-comment-premium"
              textWrap="true"
            />
          </StackLayout>
          
          <Button
            v-if="reviews.length > 5"
            :text="`Voir tous les avis (${reviews.length})`"
            class="btn-see-more-premium"
            @tap="showAllReviews"
          />
        </StackLayout>

        <!-- Message si aucun avis -->
        <StackLayout class="section" v-else-if="game.gameId">
          <Label text="⭐ Avis de la communauté" class="section-title" />
          <StackLayout class="empty-reviews">
            <Label text="💬" class="empty-reviews-emoji" />
            <Label text="Aucun avis pour l'instant" class="empty-reviews-text" />
            <Label text="Sois le premier à donner ton avis !" class="empty-reviews-sub" />
          </StackLayout>
        </StackLayout>

        <!-- Footer spacer -->
        <StackLayout class="footer-spacer" />
      </StackLayout>
    </ScrollView>

    <!-- ACTIONS FIXES EN BAS -->
    <GridLayout row="1" columns="*, *" class="fixed-actions-premium">
      <Button
        col="0"
        :text="isInCollection ? '✓ Dans ma collec' : '➕ Ajouter'"
        :class="['action-btn-premium', isInCollection ? 'btn-added-premium' : 'btn-add-premium']"
        @tap="toggleCollection"
      />
      <Button
        col="1"
        text="⭐ Donner mon avis"
        class="action-btn-premium btn-review-premium"
        @tap="openReviewModal"
        :isEnabled="!!game.gameId"
      />
    </GridLayout>
  </GridLayout>
</template>

<script>
import { alert, action, prompt, confirm } from '@nativescript/core';
import { api } from '../services/api';
import { authStore } from '../store/auth';
import { collectionStore } from '../store/collection';

export default {
  props: ['goToTab'],
  data() {
    return {
      game: {},
      isInCollection: false,
      reviews: [],
      stats: {
        collections: '—',
        avgNote: '—',
        totalReviews: '—'
      },
      loading: false
    };
  },
  computed: {
    headerIcon() {
      return this.game.icon || '🎮';
    },
    headerTitle() {
      return this.game.titre || this.game.title || 'Titre inconnu';
    },
    headerPlatform() {
      return this.game.plateforme || this.game.platform || 'Plateforme inconnue';
    },
    detailsYear() {
      const year = this.game.anneeSortie || this.game.AnneeSortie || this.game.year;
      return year && year > 0 ? year : 'Non renseignée';
    },
    detailsPlatform() {
      return this.game.plateforme || this.game.platform || 'Inconnue';
    },
    detailsRarity() {
      return this.game.rarete || this.game.rarity || 'Commun';
    },
    detailsId() {
      return (
        '#' +
        (this.game.gameId ||
          this.game.id ||
          this.game.externalId ||
          'N/A')
      );
    }
  },
  async mounted() {
    if (this.$root.selectedGame) {
      this.game = this.$root.selectedGame;
      await this.loadGameData();
    } else {
      this.game = {
        titre: 'Jeu non trouvé',
        plateforme: 'Inconnue',
        icon: '🎮'
      };
    }
  },
  methods: {
    async loadGameData() {
      try {
        if (!this.game.gameId) {
          console.log('ℹ️ Jeu sans gameId backend, affichage en mode lecture seule.');
          this.stats = {
            collections: '—',
            avgNote: '—',
            totalReviews: 0
          };
          if (this.game.externalId) {
            const local = collectionStore.getLocalCollection();
            this.isInCollection = local.some(
              item => item.externalId === this.game.externalId
            );
          } else {
            this.isInCollection = false;
          }
          return;
        }

        const allReviews = await api.getReviews();
        this.reviews = allReviews
          .filter(r => (r.gameId || r.GameId) === this.game.gameId)
          .map(r => ({
            username: r.username || r.Username || 'Anonyme',
            note: r.note || r.Note || 0,
            commentaire: r.commentaire || r.Commentaire,
            datePublication: r.datePublication || r.DatePublication
          }))
          .sort((a, b) => new Date(b.datePublication) - new Date(a.datePublication));

        this.stats.totalReviews = this.reviews.length;
        if (this.reviews.length > 0) {
          const totalNotes = this.reviews.reduce((sum, r) => sum + r.note, 0);
          this.stats.avgNote = (totalNotes / this.reviews.length).toFixed(1);
        } else {
          this.stats.avgNote = '—';
        }

        // Vérifier si le jeu est dans la collection de l'utilisateur
        try {
          const checkResult = await api.checkIfInCollection(this.game.gameId);
          this.isInCollection = checkResult.inCollection || false;
        } catch (error) {
          console.log('Backend non disponible, utilisation du cache local');
          this.isInCollection = collectionStore.isInLocal(this.game.gameId);
        }

        // Nombre de collectionneurs : pour l'instant, on affiche 1 si TU l'as,
        // sinon 0. (on ne dispose pas encore du nombre global côté backend)
        this.stats.collections = this.isInCollection ? 1 : 0;
      } catch (error) {
        console.error('Erreur chargement données:', error);
      }
    },
    goBack() {
      if (this.goToTab) {
        this.goToTab('games');
      }
    },
    async toggleCollection() {
      if (this.isInCollection) {
        await alert({
          title: '📚 Dans ta collection',
          message: `"${this.game.titre || this.game.title}" est déjà dans ta collection.\n\nTu peux gérer tes jeux depuis l'onglet Collection.`,
          okButtonText: 'OK'
        });
        return;
      }
      await this.addToCollection();
    },
    async addToCollection() {
      if (this.loading) return;
      
      try {
        this.loading = true;

        // Étape 1 : Choisir le format
        const formatResult = await action({
          title: 'Format de possession',
          message: this.game.titre || this.game.title,
          cancelButtonText: 'Annuler',
          actions: ['📀 Physique', '💾 Numérique']
        });

        if (formatResult === 'Annuler' || !formatResult) {
          return;
        }

        const formatPossession = formatResult.indexOf('Physique') !== -1 ? 'Physique' : 'Numérique';

        // Étape 2 : Choisir la note (optionnel)
        const noteResult = await action({
          title: 'Note personnelle (optionnel)',
          message: this.game.titre || this.game.title,
          cancelButtonText: 'Sans noter',
          actions: ['⭐ 1 étoile', '⭐⭐ 2 étoiles', '⭐⭐⭐ 3 étoiles', '⭐⭐⭐⭐ 4 étoiles', '⭐⭐⭐⭐⭐ 5 étoiles']
        });

        let notePerso = null;
        if (noteResult !== 'Sans noter' && noteResult !== false) {
          const match = noteResult.match(/\d+/);
          if (match) {
            notePerso = parseInt(match[0]);
          }
        }

        let backendGameId = this.game.gameId || null;

        if (!backendGameId) {
          const created = await api.createGame({
            titre: this.game.titre || this.game.title,
            plateforme: this.game.plateforme || this.game.platform || 'PC',
            anneeSortie: this.game.anneeSortie || 0,
            imageUrl: this.game.imageUrl || null,
            rarete: this.game.rarete || 'Commun'
          });

          backendGameId = created.gameId || created.GameId;
          this.game.gameId = backendGameId;
        }

        if (!backendGameId) {
          throw new Error("Impossible de récupérer l'ID du jeu dans le backend.");
        }

        await api.addToCollection(backendGameId, notePerso, 'backlog', formatPossession);
        this.isInCollection = true;
        
        await alert({
          title: '✓ Ajouté à ta collection !',
          message: `"${this.game.titre || this.game.title}" a été ajouté à ta collection${notePerso ? ` avec ${notePerso} étoile(s)` : ''}.`,
          okButtonText: 'Super !'
        });

      } catch (error) {
        console.error('❌ ERREUR AJOUT COLLECTION:', error);
        await alert({
          title: '❌ Erreur',
          message: error.message || "Impossible d'ajouter ce jeu à ta collection.",
          okButtonText: 'OK'
        });
      } finally {
        this.loading = false;
      }
    },
    async openReviewModal() {
      if (this.loading || !this.game.gameId) return;

      try {
        const noteResult = await action({
          title: 'Donner mon avis',
          message: 'Quelle note donnes-tu à ce jeu ?',
          cancelButtonText: 'Annuler',
          actions: ['⭐ 1/5 - Mauvais', '⭐⭐ 2/5 - Moyen', '⭐⭐⭐ 3/5 - Bien', '⭐⭐⭐⭐ 4/5 - Très bien', '⭐⭐⭐⭐⭐ 5/5 - Excellent']
        });

        if (noteResult === 'Annuler' || noteResult === false) return;

        const match = noteResult.match(/\d+/);
        if (!match) return;
        
        const note = parseInt(match[0]);

        const commentResult = await prompt({
          title: 'Ton commentaire (optionnel)',
          message: `Note : ${note}/5`,
          okButtonText: 'Publier',
          cancelButtonText: 'Sans commentaire',
          inputType: 'text',
          defaultText: ''
        });

        let commentaire = null;
        if (commentResult.result && commentResult.text && commentResult.text.trim() !== '') {
          commentaire = commentResult.text.trim();
        }

        await api.createReview(this.game.gameId, note, commentaire);
        
        await alert({
          title: '✓ Avis publié !',
          message: 'Ton avis a été enregistré.',
          okButtonText: 'Super !'
        });

        await this.loadGameData();

      } catch (error) {
        console.error('❌ ERREUR CRÉATION AVIS:', error);
        await alert({
          title: '❌ Erreur',
          message: error.message || 'Impossible de publier ton avis.',
          okButtonText: 'OK'
        });
      }
    },
    showAllReviews() {
      alert('Fonctionnalité "Voir tous les avis" à implémenter.');
    },
    getRarityEmoji(rarity) {
      const emojis = {
        'Commun': '⚪',
        'Peu Commun': '🟢',
        'Rare': '🔵',
        'Très Rare': '🟣',
        'Légendaire': '🟡'
      };
      return emojis[rarity] || '⚪';
    },
    getRarityClass(rarity) {
      const classes = {
        'Commun': 'common',
        'Peu Commun': 'uncommon',
        'Rare': 'rare',
        'Très Rare': 'very-rare',
        'Légendaire': 'legendary'
      };
      return classes[rarity] || 'common';
    },
    getRarityDescription(rarity) {
      const descriptions = {
        'Commun': 'Un jeu facile à trouver, souvent très répandu.',
        'Peu Commun': 'Un jeu un peu moins courant, mais toujours accessible.',
        'Rare': 'Un jeu qui commence à être difficile à dénicher.',
        'Très Rare': 'Une véritable perle, très recherchée par les collectionneurs.',
        'Légendaire': 'Le Saint Graal ! Extrêmement difficile à trouver, une pièce de collection.'
      };
      return descriptions[rarity] || 'Description non disponible.';
    },
    getStars(note) {
      return '⭐'.repeat(note) + '☆'.repeat(5 - note);
    },
    getStarsDisplay(avgNote) {
      if (avgNote === '—' || !avgNote) return '☆☆☆☆☆';
      const num = parseFloat(avgNote);
      if (isNaN(num)) return '☆☆☆☆☆';
      const full = Math.floor(num);
      const half = num % 1 >= 0.5;
      return '⭐'.repeat(full) + (half ? '⭐' : '') + '☆'.repeat(5 - full - (half ? 1 : 0));
    },
    formatDate(dateString) {
      if (!dateString) return 'N/A';
      const date = new Date(dateString);
      const now = new Date();
      const diffTime = Math.abs(now - date);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) return 'Aujourd\'hui';
      if (diffDays === 1) return 'Hier';
      if (diffDays < 7) return `Il y a ${diffDays} jours`;
      if (diffDays < 30) return `Il y a ${Math.floor(diffDays / 7)} semaines`;
      if (diffDays < 365) return `Il y a ${Math.floor(diffDays / 30)} mois`;
      return `Il y a ${Math.floor(diffDays / 365)} an(s)`;
    }
  }
};
</script>

<style scoped>
/* ===== SCROLL & SCREEN ===== */
.details-scroll {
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

.btn-back-hero {
  background-color: rgba(15, 23, 42, 0.8);
  color: #f8fafc;
  font-size: 14;
  font-weight: 600;
  padding: 10 16;
  border-radius: 12;
  border-width: 1;
  border-color: #1e293b;
  margin-bottom: 24;
  width: 100;
}

.hero-content {
  align-items: center;
}

.hero-icon-container {
  width: 100;
  height: 100;
  border-radius: 50;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  align-items: center;
  justify-content: center;
  margin-bottom: 20;
}

.hero-icon {
  font-size: 56;
  text-align: center;
}

.hero-title {
  font-size: 32;
  font-weight: 800;
  color: #f8fafc;
  text-align: center;
  margin-bottom: 12;
}

.hero-platform {
  font-size: 18;
  color: #94a3b8;
  text-align: center;
  margin-bottom: 20;
}

.collection-badge-hero {
  flex-direction: row;
  align-items: center;
  padding: 10 20;
  background: linear-gradient(135deg, rgba(34, 197, 94, 0.2) 0%, rgba(16, 185, 129, 0.15) 100%);
  border-radius: 999;
  border-width: 2;
  border-color: #22c55e;
}

.badge-check {
  font-size: 18;
  color: #22c55e;
  font-weight: 700;
  margin-right: 8;
}

.badge-text {
  font-size: 14;
  font-weight: 700;
  color: #22c55e;
}

/* ===== SECTIONS ===== */
.section {
  padding: 0 24 32 24;
}

.section-header {
  margin-bottom: 20;
  align-items: center;
}

.section-title {
  font-size: 20;
  font-weight: 800;
  color: #f8fafc;
  margin-bottom: 20;
}

.section-count {
  font-size: 14;
  font-weight: 700;
  color: #6366f1;
  padding: 6 12;
  background-color: rgba(99, 102, 241, 0.15);
  border-radius: 999;
}

/* ===== STATS PREMIUM ===== */
.stats-grid-premium {
  background-color: #0f172a;
  border-radius: 16;
  padding: 24;
  border-width: 1;
  border-color: #1e293b;
}

.stat-premium {
  align-items: center;
  padding: 8 0;
}

.stat-border-premium {
  border-left-width: 1;
  border-left-color: #1e293b;
}

.stat-stars {
  font-size: 20;
  margin-bottom: 8;
  text-align: center;
}

.stat-value-premium {
  font-size: 28;
  font-weight: 800;
  color: #f8fafc;
  margin-bottom: 6;
  text-align: center;
}

.stat-label-premium {
  font-size: 12;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5;
  text-align: center;
}

/* ===== INFO CARD PREMIUM ===== */
.info-card-premium {
  background-color: #0f172a;
  border-radius: 16;
  padding: 24;
  border-width: 1;
  border-color: #1e293b;
}

.info-grid-premium {
  row-gap: 20;
}

.info-emoji {
  font-size: 24;
  margin-right: 16;
  vertical-align: top;
}

.info-item {
  vertical-align: top;
}

.info-label-premium {
  font-size: 12;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5;
  margin-bottom: 4;
}

.info-value-premium {
  font-size: 16;
  font-weight: 700;
  color: #f8fafc;
}

.rarity-common { color: #94a3b8; }
.rarity-uncommon { color: #22c55e; }
.rarity-rare { color: #3b82f6; }
.rarity-very-rare { color: #a855f7; }
.rarity-legendary { color: #fbbf24; }

/* ===== RARITY CARD PREMIUM ===== */
.rarity-card-premium {
  padding: 32;
  border-radius: 16;
  border-width: 2;
  align-items: center;
}

.rarity-common {
  background: linear-gradient(135deg, rgba(148, 163, 184, 0.1) 0%, rgba(15, 23, 42, 1) 100%);
  border-color: #94a3b8;
}

.rarity-uncommon {
  background: linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(15, 23, 42, 1) 100%);
  border-color: #22c55e;
}

.rarity-rare {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(15, 23, 42, 1) 100%);
  border-color: #3b82f6;
}

.rarity-very-rare {
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.1) 0%, rgba(15, 23, 42, 1) 100%);
  border-color: #a855f7;
}

.rarity-legendary {
  background: linear-gradient(135deg, rgba(251, 191, 36, 0.1) 0%, rgba(15, 23, 42, 1) 100%);
  border-color: #fbbf24;
}

.rarity-emoji-premium {
  font-size: 48;
  margin-bottom: 12;
}

.rarity-title-premium {
  font-size: 24;
  font-weight: 800;
  color: #f8fafc;
  margin-bottom: 12;
  text-align: center;
}

.rarity-desc-premium {
  font-size: 14;
  color: #94a3b8;
  text-align: center;
}

/* ===== REVIEWS PREMIUM ===== */
.review-card-premium {
  background-color: #0f172a;
  border-radius: 16;
  padding: 20;
  margin-bottom: 16;
  border-width: 1;
  border-color: #1e293b;
}

.review-header-premium {
  margin-bottom: 12;
  align-items: center;
}

.review-avatar {
  width: 44;
  height: 44;
  border-radius: 22;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  align-items: center;
  justify-content: center;
  margin-right: 12;
}

.review-avatar-text {
  font-size: 18;
  font-weight: 800;
  color: #ffffff;
}

.review-username-premium {
  font-size: 16;
  font-weight: 700;
  color: #f8fafc;
  margin-bottom: 4;
}

.review-date-premium {
  font-size: 12;
  color: #64748b;
}

.review-rating {
  align-items: flex-end;
}

.review-stars-premium {
  font-size: 16;
  margin-bottom: 4;
  text-align: right;
}

.review-note-premium {
  font-size: 12;
  font-weight: 700;
  color: #fbbf24;
  text-align: right;
}

.review-comment-premium {
  font-size: 14;
  color: #cbd5e1;
  line-height: 20;
}

.btn-see-more-premium {
  background-color: #1e293b;
  color: #94a3b8;
  padding: 14;
  border-radius: 12;
  font-size: 14;
  font-weight: 600;
  border-width: 1;
  border-color: #334155;
  margin-top: 8;
}

.empty-reviews {
  padding: 40 24;
  align-items: center;
  background-color: #0f172a;
  border-radius: 16;
  border-width: 1;
  border-color: #1e293b;
}

.empty-reviews-emoji {
  font-size: 48;
  margin-bottom: 16;
}

.empty-reviews-text {
  font-size: 16;
  font-weight: 700;
  color: #f8fafc;
  margin-bottom: 8;
}

.empty-reviews-sub {
  font-size: 14;
  color: #94a3b8;
  text-align: center;
}

/* ===== FIXED ACTIONS PREMIUM ===== */
.fixed-actions-premium {
  background-color: #0f172a;
  padding: 16 24;
  border-top-width: 1;
  border-top-color: #1e293b;
}

.action-btn-premium {
  font-size: 16;
  font-weight: 700;
  padding: 16;
  border-radius: 16;
  border-width: 0;
  margin: 0 6;
}

.btn-add-premium {
  background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
  color: #ffffff;
}

.btn-added-premium {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: #ffffff;
}

.btn-review-premium {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: #ffffff;
}

/* ===== FOOTER ===== */
.footer-spacer {
  height: 24;
}
</style>
