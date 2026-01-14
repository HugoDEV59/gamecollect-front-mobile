<template>
  <GridLayout rows="auto, *">
    <!-- Header avec bouton retour -->
    <GridLayout row="0" columns="auto, *" class="header-bar">
      <Button col="0" text="←" class="btn-back" @tap="goBack" />
      <Label col="1" :text="profile ? profile.username : 'Profil'" class="header-title" />
    </GridLayout>

    <!-- Loading -->
    <StackLayout v-if="loading" row="1" class="loading-state">
      <Label text="🔄" class="loading-emoji" />
      <Label text="Chargement du profil..." class="loading-text" />
    </StackLayout>

    <!-- Profil chargé -->
    <ScrollView v-else-if="profile" row="1" class="profile-scroll">
      <StackLayout class="screen">
        <!-- HERO SECTION -->
        <StackLayout class="hero-section">
          <StackLayout class="hero-content">
            <StackLayout class="avatar-container-mega">
              <Label :text="userInitial" class="avatar-text-mega" />
            </StackLayout>
            <Label :text="profile.username" class="hero-name-mega" />
            <Label :text="'👑 ' + (profile.role || 'User')" class="hero-role-mega" />
            <Label
              :text="'Membre depuis ' + formatDate(profile.dateInscription)"
              class="hero-date-mega"
              textWrap="true"
            />
            
            <!-- Badge statut ami -->
            <StackLayout v-if="friendshipStatus === 'friends'" class="friendship-badge-active">
              <Label text="✓ Ami" class="friendship-text-active" />
            </StackLayout>
            <StackLayout v-else-if="friendshipStatus === 'pending'" class="friendship-badge-pending">
              <Label text="⏳ En attente" class="friendship-text-pending" />
            </StackLayout>
          </StackLayout>
        </StackLayout>

        <!-- STATS PRINCIPALES -->
        <StackLayout class="section">
          <Label text="📊 Statistiques" class="section-title" />
          <GridLayout columns="*, *" rows="auto, auto, auto" class="stats-grid-premium">
            <StackLayout row="0" col="0" class="stat-card-premium stat-primary">
              <Label text="📚" class="stat-emoji" />
              <Label :text="profile.totalGames || 0" class="stat-value-premium" />
              <Label text="Jeux" class="stat-label-premium" />
            </StackLayout>
            <StackLayout row="0" col="1" class="stat-card-premium stat-secondary">
              <Label text="⭐" class="stat-emoji" />
              <Label :text="profile.totalReviews || 0" class="stat-value-premium" />
              <Label text="Avis" class="stat-label-premium" />
            </StackLayout>
            <StackLayout row="1" col="0" class="stat-card-premium stat-accent">
              <Label text="✅" class="stat-emoji" />
              <Label :text="profile.completedGames || 0" class="stat-value-premium" />
              <Label text="Terminés" class="stat-label-premium" />
            </StackLayout>
            <StackLayout row="1" col="1" class="stat-card-premium stat-success">
              <Label text="⭐" class="stat-emoji" />
              <Label :text="(profile.averageNote || 0).toFixed(1)" class="stat-value-premium" />
              <Label text="Note moy." class="stat-label-premium" />
            </StackLayout>
            <StackLayout row="2" col="0" class="stat-card-premium stat-info">
              <Label text="📀" class="stat-emoji" />
              <Label :text="profile.physicalGames || 0" class="stat-value-premium" />
              <Label text="Physique" class="stat-label-premium" />
            </StackLayout>
            <StackLayout row="2" col="1" class="stat-card-premium stat-warning">
              <Label text="💾" class="stat-emoji" />
              <Label :text="profile.digitalGames || 0" class="stat-value-premium" />
              <Label text="Numérique" class="stat-label-premium" />
            </StackLayout>
          </GridLayout>
        </StackLayout>

        <!-- TROPHÉES -->
        <StackLayout class="section" v-if="trophies.length > 0">
          <GridLayout columns="*, auto" class="section-header">
            <Label col="0" text="🏆 Ses Trophées" class="section-title" />
            <Label col="1" :text="trophies.length" class="section-count" />
          </GridLayout>

          <GridLayout
            :columns="trophies.length >= 3 ? '*, *, *' : (trophies.length === 2 ? '*, *' : '*')"
            class="trophies-grid-public"
          >
            <StackLayout
              v-for="(trophy, index) in trophies.slice(0, 6)"
              :key="trophy.id"
              :col="index % 3"
              :class="['trophy-card-public', 'trophy-' + trophy.rarity]"
            >
              <Label :text="trophy.emoji" class="trophy-emoji-public" />
              <Label :text="trophy.name" class="trophy-name-public" textWrap="true" />
            </StackLayout>
          </GridLayout>
        </StackLayout>

        <!-- SA COLLECTION -->
        <StackLayout class="section">
          <GridLayout columns="*, auto" class="section-header">
            <Label col="0" text="💾 Sa Collection" class="section-title" />
            <Label col="1" :text="collection.length" class="section-count" />
          </GridLayout>

          <StackLayout v-if="collection.length === 0" class="empty-state-compact">
            <Label text="📦" class="empty-emoji-compact" />
            <Label text="Collection vide" class="empty-title-compact" />
          </StackLayout>

          <StackLayout v-else>
            <StackLayout
              v-for="game in collection.slice(0, 15)"
              :key="game.userGameId"
              class="game-card-public"
            >
              <GridLayout columns="auto, *, auto" class="game-card-content-public">
                <Label col="0" :text="game.icon" class="game-icon-public" />
                <StackLayout col="1" class="game-info-public">
                  <Label :text="game.titre" class="game-title-public" textWrap="true" />
                  <GridLayout columns="auto, auto, auto" class="game-meta-public">
                    <Label col="0" :text="game.plateforme" class="game-platform-public" />
                    <Label col="1" text=" • " class="game-separator-public" />
                    <Label
                      col="2"
                      :text="game.formatPossession === 'Numérique' ? '💾' : '📀'"
                      class="game-format-public"
                    />
                  </GridLayout>
                </StackLayout>
                <Label
                  col="2"
                  v-if="game.notePerso"
                  :text="'⭐ ' + game.notePerso"
                  class="game-note-public"
                />
              </GridLayout>
            </StackLayout>

            <Button
              v-if="collection.length > 15"
              :text="'Voir toute la collection (' + collection.length + ')'"
              class="btn-see-more-premium"
            />
          </StackLayout>
        </StackLayout>

        <!-- SES AVIS -->
        <StackLayout class="section" v-if="userReviews.length > 0">
          <GridLayout columns="*, auto" class="section-header">
            <Label col="0" text="⭐ Ses Avis" class="section-title" />
            <Label col="1" :text="userReviews.length" class="section-count" />
          </GridLayout>

          <StackLayout
            v-for="(review, index) in userReviews.slice(0, 10)"
            :key="index"
            class="review-card-public"
          >
            <GridLayout columns="*, auto" class="review-header-public">
              <Label col="0" :text="review.gameTitle" class="review-game-title" textWrap="true" />
              <StackLayout col="1" class="review-rating-public">
                <Label :text="getStars(review.note)" class="review-stars-public" />
              </StackLayout>
            </GridLayout>
            <Label
              v-if="review.commentaire"
              :text="review.commentaire"
              class="review-comment-public"
              textWrap="true"
            />
            <Label :text="formatDate(review.datePublication)" class="review-date-public" />
          </StackLayout>

          <Button
            v-if="userReviews.length > 10"
            :text="'Voir tous les avis (' + userReviews.length + ')'"
            class="btn-see-more-premium"
          />
        </StackLayout>

        <!-- COMPARAISON DE COLLECTIONS -->
        <StackLayout class="section" v-if="comparison.common.length > 0">
          <Label text="🤝 Jeux en commun" class="section-title" />
          <StackLayout class="comparison-card">
            <GridLayout columns="*, *" class="comparison-stats">
              <StackLayout col="0" class="comparison-stat">
                <Label :text="comparison.common.length" class="comparison-value" />
                <Label text="En commun" class="comparison-label" />
              </StackLayout>
              <StackLayout col="1" class="comparison-stat">
                <Label :text="comparison.percentage + '%'" class="comparison-value" />
                <Label text="Similitude" class="comparison-label" />
              </StackLayout>
            </GridLayout>

            <StackLayout class="common-games-list">
              <Label
                v-for="game in comparison.common.slice(0, 5)"
                :key="game.gameId"
                :text="'• ' + game.titre"
                class="common-game-item"
                textWrap="true"
              />
              <Label
                v-if="comparison.common.length > 5"
                :text="'... et ' + (comparison.common.length - 5) + ' autre' + (comparison.common.length - 5 > 1 ? 's' : '')"
                class="common-game-more"
              />
            </StackLayout>
          </StackLayout>
        </StackLayout>

        <!-- Footer spacer -->
        <StackLayout class="footer-spacer" />
      </StackLayout>
    </ScrollView>

    <!-- Erreur -->
    <StackLayout v-else row="1" class="error-state">
      <Label text="❌" class="error-emoji" />
      <Label text="Impossible de charger ce profil" class="error-title" />
      <Button text="← Retour" class="btn-back-error" @tap="goBack" />
    </StackLayout>
  </GridLayout>
</template>

<script>
import { api } from '../services/api';
import { alert } from '@nativescript/core';
import { TROPHIES, getUnlockedTrophies, calculateStats, calculateChallengeProgress, CHALLENGES } from '../services/achievements';
import { authStore } from '../store/auth';

export default {
  props: ['goToTab'],
  data() {
    return {
      profile: null,
      collection: [],
      userReviews: [],
      trophies: [],
      comparison: {
        common: [],
        percentage: 0
      },
      friendshipStatus: null,
      loading: false
    };
  },
  computed: {
    userInitial() {
      if (!this.profile || !this.profile.username) return 'U';
      return this.profile.username.charAt(0).toUpperCase();
    }
  },
  async mounted() {
    await this.loadProfile();
  },
  async activated() {
    console.log('🔄 PublicProfilePage activée');
    await this.loadProfile();
  },
  methods: {
    async loadProfile() {
      this.loading = true;
      try {
        const selectedUser = this.$root.selectedPublicUser;
        
        if (!selectedUser || !selectedUser.username) {
          console.error('❌ Aucun utilisateur sélectionné');
          await alert({
            title: '❌ Erreur',
            message: 'Aucun utilisateur sélectionné.',
            okButtonText: 'OK'
          });
          this.goBack();
          return;
        }

        console.log('📱 Chargement du profil public:', selectedUser.username);

        // Charger toutes les données en parallèle
        const [profileData, collectionData, allReviews, allGames, myCollection] = await Promise.all([
          api.getPublicUserProfile(selectedUser.username).catch(() => null),
          api.getUserCollection(selectedUser.userId).catch(() => []),
          api.getReviews().catch(() => []),
          api.getGames().catch(() => []),
          api.getMyCollection().catch(() => [])
        ]);

        if (!profileData) {
          console.error('❌ Profil introuvable');
          throw new Error('Profil introuvable');
        }

        console.log('👤 ProfileData reçu:', profileData);
        console.log('📋 Username:', profileData.username);
        console.log('📋 UserId:', profileData.userId);

        // Normaliser les données AVANT de créer le profil
        const rawCollection = Array.isArray(collectionData) ? collectionData : [];
        const normalizedReviews = Array.isArray(allReviews) ? allReviews : [];
        const normalizedGames = Array.isArray(allGames) ? allGames : [];
        const normalizedMyCollection = Array.isArray(myCollection) ? myCollection : [];

        // Calculer les VRAIES stats à partir de la collection et des avis
        const userReviewsFiltered = normalizedReviews.filter(r => (r.userId || r.UserId) === selectedUser.userId);
        
        console.log('🔍 Debug rawCollection:', rawCollection.length, 'jeux');
        console.log('📋 Détails des jeux (premiers 3):', rawCollection.slice(0, 3).map(ug => ({
          statut: ug.statut || ug.Statut,
          format: ug.formatPossession || ug.FormatPossession
        })));
        
        const totalGames = rawCollection.length;
        
        // Pour les jeux anciens (avant migration), on compte comme "backlog" si null
        const completedGames = rawCollection.filter(ug => {
          const status = ug.statut || ug.Statut;
          return status === 'completed';
        }).length;
        
        // Pour les jeux anciens (avant migration), on compte comme "Physique" par défaut si null
        const physicalGames = rawCollection.filter(ug => {
          const format = ug.formatPossession || ug.FormatPossession;
          // Si null/undefined, on considère comme Physique (valeur par défaut)
          return !format || format === 'Physique';
        }).length;
        
        const digitalGames = rawCollection.filter(ug => {
          const format = ug.formatPossession || ug.FormatPossession;
          return format === 'Numérique';
        }).length;
        
        console.log('📊 Stats calculées détaillées:', {
          totalGames,
          completedGames,
          physicalGames,
          digitalGames,
          backlogGames: totalGames - completedGames
        });
        
        const totalReviews = userReviewsFiltered.length;
        const averageNote = totalReviews > 0 
          ? userReviewsFiltered.reduce((sum, r) => sum + (r.note || r.Note || 0), 0) / totalReviews
          : 0;

        // Créer le profil avec les vraies stats calculées
        this.profile = {
          ...profileData,
          username: profileData.username || selectedUser.username, // Fallback au selectedUser si profileData.username est null
          userId: profileData.userId || selectedUser.userId,
          totalGames,
          completedGames,
          physicalGames,
          digitalGames,
          totalReviews,
          averageNote
        };
        
        console.log('✅ Profil final créé:', {
          username: this.profile.username,
          userId: this.profile.userId,
          stats: { totalGames, completedGames, physicalGames, digitalGames, totalReviews, averageNote: averageNote.toFixed(1) }
        });


        // Créer une map des jeux
        const gamesMap = new Map();
        normalizedGames.forEach(game => {
          const id = game.gameId || game.GameId;
          gamesMap.set(id, game);
        });

        // Mapper la collection avec les détails des jeux
        this.collection = rawCollection
          .map(userGame => {
            const gameDetails = gamesMap.get(userGame.gameId || userGame.GameId);
            if (!gameDetails) return null;
            
            return {
              userGameId: userGame.userGameId || userGame.UserGameId,
              gameId: userGame.gameId || userGame.GameId,
              titre: gameDetails.titre || gameDetails.Titre,
              plateforme: gameDetails.plateforme || gameDetails.Plateforme,
              formatPossession: userGame.formatPossession || userGame.FormatPossession || 'Physique',
              notePerso: userGame.notePerso || userGame.NotePerso,
              icon: this.getPlatformIcon(gameDetails.plateforme || gameDetails.Plateforme)
            };
          })
          .filter(g => g !== null)
          .sort((a, b) => (b.notePerso || 0) - (a.notePerso || 0)); // Trier par note

        // Filtrer les avis de cet utilisateur
        this.userReviews = normalizedReviews
          .filter(r => (r.userId || r.UserId) === selectedUser.userId)
          .map(r => {
            const gameDetails = gamesMap.get(r.gameId || r.GameId);
            return {
              gameTitle: gameDetails ? (gameDetails.titre || gameDetails.Titre) : 'Jeu inconnu',
              note: r.note || r.Note || 0,
              commentaire: r.commentaire || r.Commentaire,
              datePublication: r.datePublication || r.DatePublication
            };
          })
          .sort((a, b) => new Date(b.datePublication) - new Date(a.datePublication));

        // Calculer et afficher les trophées de l'utilisateur
        // (Pour l'instant, on estime les trophées basés sur ses stats)
        const userDetails = {
          dateCreation: this.profile.dateInscription,
          DateCreation: this.profile.dateInscription
        };
        const userStats = calculateStats(userDetails, rawCollection, this.userReviews, normalizedGames);
        
        const unlockedTrophyIds = [];
        CHALLENGES.forEach(challenge => {
          const progress = calculateChallengeProgress(challenge, userStats);
          if (progress.completed) {
            unlockedTrophyIds.push(challenge.trophy);
          }
        });

        this.trophies = unlockedTrophyIds
          .map(id => TROPHIES[id])
          .filter(t => t !== undefined);

        // Calculer la comparaison de collections
        const myGameIds = new Set(normalizedMyCollection.map(ug => ug.gameId || ug.GameId));
        const friendGameIds = new Set(rawCollection.map(ug => ug.gameId || ug.GameId));
        
        const commonGameIds = [...myGameIds].filter(id => friendGameIds.has(id));
        
        this.comparison.common = commonGameIds
          .map(gameId => gamesMap.get(gameId))
          .filter(g => g !== null);

        if (myGameIds.size > 0 && friendGameIds.size > 0) {
          this.comparison.percentage = Math.round((commonGameIds.length / Math.max(myGameIds.size, friendGameIds.size)) * 100);
        } else {
          this.comparison.percentage = 0;
        }

        // Déterminer le statut d'amitié
        this.friendshipStatus = this.profile.friendshipStatus || 'none';

        console.log('✅ Profil chargé:', this.profile.username);
        console.log('✅ Collection:', this.collection.length, 'jeux');
        console.log('✅ Avis:', this.userReviews.length);
        console.log('✅ Trophées:', this.trophies.length);
        console.log('✅ Jeux en commun:', this.comparison.common.length);
      } catch (error) {
        console.error('❌ Erreur chargement profil:', error);
        this.profile = null;
      } finally {
        this.loading = false;
      }
    },
    goBack() {
      if (this.goToTab) {
        this.goToTab('friends');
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
        'Xbox Series': '🎮',
        'Multi': '🕹️'
      };
      return icons[platform] || '🎮';
    },
    getStars(note) {
      if (!note) return '☆☆☆☆☆';
      const roundedNote = Math.round(note);
      return '⭐'.repeat(roundedNote) + '☆'.repeat(5 - roundedNote);
    },
    formatDate(dateString) {
      if (!dateString) return 'N/A';
      try {
        const date = new Date(dateString);
        const now = new Date();
        const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Aujourd\'hui';
        if (diffDays === 1) return 'Hier';
        if (diffDays < 7) return `Il y a ${diffDays} jours`;
        if (diffDays < 30) return `Il y a ${Math.floor(diffDays / 7)} semaines`;
        if (diffDays < 365) return `Il y a ${Math.floor(diffDays / 30)} mois`;
        return date.toLocaleDateString('fr-FR', { year: 'numeric', month: 'long' });
      } catch (e) {
        return dateString;
      }
    }
  }
};
</script>

<style scoped>
.header-bar {
  background-color: #0f172a;
  padding: 12 16;
  border-bottom-width: 1;
  border-bottom-color: #1e293b;
  align-items: center;
}

.btn-back {
  font-size: 24;
  font-weight: 700;
  color: #6366f1;
  background-color: transparent;
  padding: 8;
  width: 40;
}

.header-title {
  font-size: 18;
  font-weight: 700;
  color: #f8fafc;
  margin-left: 8;
}

.loading-state,
.error-state {
  padding: 48 24;
  align-items: center;
  justify-content: center;
  background-color: #020617;
}

.loading-emoji,
.error-emoji {
  font-size: 48;
  margin-bottom: 16;
}

.loading-text,
.error-title {
  font-size: 16;
  color: #94a3b8;
}

.btn-back-error {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: #ffffff;
  font-size: 16;
  font-weight: 700;
  border-radius: 12;
  padding: 16;
  margin-top: 24;
}

.profile-scroll {
  background-color: #020617;
}

.screen {
  padding: 0;
  min-height: 100%;
}

/* Hero Section */
.hero-section {
  padding: 40 24 32 24;
  background: linear-gradient(180deg, #0f172a 0%, #020617 100%);
  border-bottom-width: 1;
  border-bottom-color: #1e293b;
}

.hero-content {
  align-items: center;
}

.avatar-container-mega {
  width: 110;
  height: 110;
  border-radius: 55;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  align-items: center;
  justify-content: center;
  margin-bottom: 16;
  border-width: 4;
  border-color: #1e293b;
}

.avatar-text-mega {
  font-size: 48;
  font-weight: 800;
  color: #ffffff;
}

.hero-name-mega {
  font-size: 32;
  font-weight: 800;
  color: #f8fafc;
  margin-bottom: 8;
}

.hero-role-mega {
  font-size: 15;
  color: #94a3b8;
  margin-bottom: 8;
}

.hero-date-mega {
  font-size: 13;
  color: #64748b;
  margin-bottom: 16;
}

.friendship-badge-active {
  background-color: #10b981;
  border-radius: 999;
  padding: 8 16;
}

.friendship-text-active {
  font-size: 14;
  font-weight: 700;
  color: #ffffff;
}

.friendship-badge-pending {
  background-color: #f59e0b;
  border-radius: 999;
  padding: 8 16;
}

.friendship-text-pending {
  font-size: 14;
  font-weight: 700;
  color: #ffffff;
}

/* Section */
.section {
  padding: 24;
  margin-bottom: 16;
}

.section-header {
  margin-bottom: 16;
  align-items: center;
}

.section-title {
  font-size: 20;
  font-weight: 800;
  color: #f8fafc;
  margin-bottom: 16;
}

.section-count {
  font-size: 16;
  font-weight: 700;
  color: #6366f1;
}

/* Stats Grid */
.stats-grid-premium {
  column-gap: 12;
  row-gap: 12;
}

.stat-card-premium {
  background-color: #0f172a;
  border-radius: 16;
  padding: 20;
  align-items: center;
  justify-content: center;
  border-width: 2;
}

.stat-primary {
  border-color: #6366f1;
}

.stat-secondary {
  border-color: #8b5cf6;
}

.stat-accent {
  border-color: #10b981;
}

.stat-success {
  border-color: #f59e0b;
}

.stat-info {
  border-color: #3b82f6;
}

.stat-warning {
  border-color: #ef4444;
}

.stat-emoji {
  font-size: 28;
  margin-bottom: 8;
}

.stat-value-premium {
  font-size: 24;
  font-weight: 800;
  color: #f8fafc;
  margin-bottom: 4;
}

.stat-label-premium {
  font-size: 12;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5;
}

/* Trophies */
.trophies-grid-public {
  column-gap: 12;
  row-gap: 12;
}

.trophy-card-public {
  background-color: #0f172a;
  border-radius: 16;
  padding: 16;
  border-width: 2;
  align-items: center;
  justify-content: center;
}

.trophy-common {
  border-color: #94a3b8;
}

.trophy-rare {
  border-color: #3b82f6;
}

.trophy-legendary {
  border-color: #f59e0b;
}

.trophy-emoji-public {
  font-size: 32;
  margin-bottom: 8;
}

.trophy-name-public {
  font-size: 11;
  font-weight: 700;
  color: #f8fafc;
  text-align: center;
}

/* Game Cards */
.game-card-public {
  background-color: #0f172a;
  border-radius: 12;
  padding: 16;
  margin-bottom: 12;
  border-width: 1;
  border-color: #1e293b;
}

.game-card-content-public {
  align-items: center;
}

.game-icon-public {
  font-size: 28;
  margin-right: 16;
}

.game-info-public {
  flex: 1;
}

.game-title-public {
  font-size: 16;
  font-weight: 700;
  color: #f8fafc;
  margin-bottom: 6;
}

.game-meta-public {
  align-items: center;
}

.game-platform-public {
  font-size: 13;
  color: #94a3b8;
}

.game-separator-public {
  font-size: 13;
  color: #475569;
  margin: 0 6;
}

.game-format-public {
  font-size: 16;
}

.game-note-public {
  font-size: 14;
  font-weight: 700;
  color: #f59e0b;
}

/* Review Cards */
.review-card-public {
  background-color: #0f172a;
  border-radius: 12;
  padding: 16;
  margin-bottom: 12;
  border-width: 1;
  border-color: #1e293b;
}

.review-header-public {
  margin-bottom: 8;
  align-items: center;
}

.review-game-title {
  font-size: 15;
  font-weight: 700;
  color: #f8fafc;
}

.review-rating-public {
  align-items: flex-end;
}

.review-stars-public {
  font-size: 14;
}

.review-comment-public {
  font-size: 14;
  color: #cbd5e1;
  margin-bottom: 8;
  line-height: 20;
}

.review-date-public {
  font-size: 12;
  color: #64748b;
}

/* Comparison */
.comparison-card {
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  border-radius: 16;
  padding: 24;
  border-width: 2;
  border-color: #6366f1;
}

.comparison-stats {
  margin-bottom: 20;
  column-gap: 20;
}

.comparison-stat {
  align-items: center;
}

.comparison-value {
  font-size: 32;
  font-weight: 800;
  color: #6366f1;
  margin-bottom: 4;
}

.comparison-label {
  font-size: 12;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5;
}

.common-games-list {
  padding: 16;
  background-color: #020617;
  border-radius: 12;
}

.common-game-item {
  font-size: 14;
  color: #f8fafc;
  margin-bottom: 8;
}

.common-game-more {
  font-size: 13;
  color: #6366f1;
  font-weight: 700;
  margin-top: 4;
}

/* Buttons */
.btn-see-more-premium {
  background-color: #1e293b;
  color: #6366f1;
  font-size: 14;
  font-weight: 700;
  border-radius: 12;
  padding: 14;
  margin-top: 8;
  border-width: 1;
  border-color: #334155;
}

/* Empty State */
.empty-state-compact {
  padding: 32 16;
  align-items: center;
}

.empty-emoji-compact {
  font-size: 36;
  margin-bottom: 12;
}

.empty-title-compact {
  font-size: 15;
  font-weight: 700;
  color: #f8fafc;
}

.footer-spacer {
  height: 80;
}
</style>
