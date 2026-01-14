<template>
  <ScrollView class="home-scroll">
    <StackLayout class="screen">
      <!-- HERO SECTION avec stats personnelles -->
      <StackLayout class="hero-section">
        <GridLayout columns="*, auto" class="hero-header">
          <StackLayout col="0">
            <Label :text="greeting" class="hero-greeting" textWrap="true" />
            <Label :text="user.username || 'Collectionneur'" class="hero-name" textWrap="true" />
          </StackLayout>
          <StackLayout col="1" class="hero-avatar">
            <Label text="🎮" class="avatar-emoji" />
          </StackLayout>
        </GridLayout>
        
        <!-- Quick Stats Cards -->
        <GridLayout columns="*, *" class="quick-stats-grid">
          <StackLayout col="0" class="quick-stat-card stat-primary" @tap="goToTab('collection')">
            <Label :text="myStats.totalGames" class="quick-stat-value" />
            <Label text="Ma Collection" class="quick-stat-label" />
            <Label text="📚" class="quick-stat-icon" />
          </StackLayout>
          <StackLayout col="1" class="quick-stat-card stat-secondary" @tap="goToTab('profile')">
            <Label :text="myStats.totalReviews" class="quick-stat-value" />
            <Label text="Mes Avis" class="quick-stat-label" />
            <Label text="⭐" class="quick-stat-icon" />
          </StackLayout>
        </GridLayout>
      </StackLayout>

      <!-- Actions rapides améliorées -->
      <StackLayout class="actions-section">
        <GridLayout columns="*, *" class="action-grid">
          <Button
            col="0"
            text="🎮 Parcourir"
            class="action-btn-modern btn-explore"
            @tap="goToTab('games')"
          />
          <Button
            col="1"
            text="💾 Collection"
            class="action-btn-modern btn-collection"
            @tap="goToTab('collection')"
          />
        </GridLayout>
      </StackLayout>

      <!-- Mes jeux récemment ajoutés -->
      <StackLayout class="section" v-if="myRecentGames.length > 0">
        <GridLayout columns="*, auto" class="section-header">
          <Label col="0" text="📥 Mes Ajouts Récents" class="section-title" />
          <Label col="1" :text="myRecentGames.length" class="section-count" />
        </GridLayout>
        <ScrollView orientation="horizontal" class="horizontal-scroll">
          <StackLayout orientation="horizontal" class="horizontal-list">
            <StackLayout
              v-for="(game, index) in myRecentGames.slice(0, 3)"
              :key="game.id || index"
              class="recent-game-card"
              @tap="viewGameDetails(game)"
            >
              <StackLayout class="recent-game-icon">
                <Label :text="getPlatformIcon(game.platform)" class="game-icon-large" />
              </StackLayout>
              <Label :text="game.title" class="recent-game-title" textWrap="true" />
              <Label :text="game.platform" class="recent-game-platform" />
            </StackLayout>
          </StackLayout>
        </ScrollView>
      </StackLayout>

      <!-- Statistiques détaillées -->
      <StackLayout class="section">
        <Label text="📊 Statistiques" class="section-title" />
        <GridLayout columns="*, *, *" class="stats-card-modern">
          <StackLayout col="0" class="stat-modern">
            <Label text="+1000" class="stat-value-modern" />
            <Label text="Jeux" class="stat-label-modern" />
          </StackLayout>
          <StackLayout col="1" class="stat-modern stat-border">
            <Label :text="myStats.totalGames || '0'" class="stat-value-modern" />
            <Label text="Ma collection" class="stat-label-modern" />
          </StackLayout>
          <StackLayout col="2" class="stat-modern stat-border">
            <Label :text="totalPlatforms || '0'" class="stat-value-modern" />
            <Label text="Plateformes" class="stat-label-modern" />
          </StackLayout>
        </GridLayout>
      </StackLayout>

      <!-- Jeux populaires / Recommandations -->
      <StackLayout class="section" v-if="popularGames.length > 0">
        <GridLayout columns="*, auto" class="section-header">
          <Label col="0" text="🔥 Jeux Populaires" class="section-title" />
          <Label col="1" text="Voir tout" class="section-link" @tap="goToTab('games')" />
        </GridLayout>
        <StackLayout
          v-for="(game, index) in popularGames.slice(0, 5)"
          :key="game.gameId || game.GameId || index"
          class="popular-game-card"
          @tap="viewGameDetails(game)"
        >
          <GridLayout columns="auto, *, auto" class="popular-game-content">
            <Label col="0" :text="getPlatformIcon(game.plateforme || game.Plateforme)" class="popular-game-icon" />
            <StackLayout col="1">
              <Label :text="game.titre || game.Titre" class="popular-game-title" textWrap="true" />
              <Label :text="(game.plateforme || game.Plateforme) + ' • ' + (game.anneeSortie || game.AnneeSortie || 'N/A')" class="popular-game-meta" />
            </StackLayout>
            <Label col="2" text="→" class="popular-game-arrow" />
          </GridLayout>
        </StackLayout>
      </StackLayout>

      <!-- Activité récente de la communauté -->
      <StackLayout class="section" v-if="recentActivity.length > 0">
        <Label text="⚡ Activité Récente" class="section-title" />
        <StackLayout
          v-for="(activity, index) in recentActivity.slice(0, 5)"
          :key="index"
          class="activity-card"
        >
          <GridLayout columns="auto, *" class="activity-content">
            <Label col="0" :text="activity.icon" class="activity-icon" />
            <StackLayout col="1">
              <Label :text="activity.message" class="activity-message" textWrap="true" />
              <Label :text="activity.time" class="activity-time" />
            </StackLayout>
          </GridLayout>
        </StackLayout>
      </StackLayout>

      <!-- Défis actifs améliorés -->
      <StackLayout class="section">
        <GridLayout columns="*, auto" class="section-header">
          <Label col="0" text="🎯 Tes Défis" class="section-title" />
          <Label col="1" :text="completedChallenges + '/' + totalChallenges" class="challenges-count-modern" />
        </GridLayout>
        
        <!-- Liste des défis -->
        <StackLayout
          v-for="(challenge, index) in activeChallenges.slice(0, 5)"
          :key="challenge.id || index"
          :class="['challenge-card-premium', challenge.progress.completed ? 'challenge-completed' : '']"
        >
          <GridLayout columns="auto, *, auto" rows="auto, auto">
            <!-- Emoji -->
            <Label col="0" rowSpan="2" :text="challenge.emoji" class="challenge-emoji-premium" />
            
            <!-- Titre et description -->
            <StackLayout col="1">
              <Label :text="challenge.title" class="challenge-title-premium" textWrap="true" />
              <Label :text="challenge.description" class="challenge-desc-premium" textWrap="true" />
              
              <!-- Barre de progression horizontale -->
              <StackLayout class="progress-container">
                <StackLayout class="progress-bar-bg">
                  <StackLayout 
                    class="progress-bar-fill" 
                    :width="Math.min(challenge.progress.progress, 100) + '%'"
                  />
                </StackLayout>
                <Label 
                  :text="challenge.progress.current + '/' + challenge.progress.target" 
                  class="progress-text-premium" 
                />
              </StackLayout>
            </StackLayout>
            
            <!-- Badge ou XP -->
            <StackLayout col="2" rowSpan="2" class="challenge-reward-premium">
              <Label v-if="challenge.progress.completed" text="✓" class="challenge-check-premium" />
              <StackLayout v-else class="xp-badge">
                <Label :text="'+' + challenge.xp" class="challenge-xp-premium" />
                <Label text="XP" class="xp-label" />
              </StackLayout>
            </StackLayout>
          </GridLayout>
        </StackLayout>
        
        <!-- Message si tous complétés -->
        <StackLayout v-if="allChallengesCompleted" class="all-completed-premium">
          <Label text="🎉" class="completed-emoji-premium" />
          <Label text="Tous les défis complétés !" class="completed-text-premium" />
          <Label text="Tu es un vrai champion !" class="completed-subtext-premium" />
        </StackLayout>
      </StackLayout>

      <!-- Footer spacer -->
      <StackLayout class="footer-spacer" />
    </StackLayout>
  </ScrollView>
</template>

<script>
import { authStore } from '../store/auth';
import { api } from '../services/api';
import { publicGamesApi } from '../services/publicGamesApi';
import { CHALLENGES, calculateChallengeProgress, calculateStats, checkAndUnlockTrophies } from '../services/achievements';
import { alert } from '@nativescript/core/ui/dialogs';
import { eventBus } from '~/services/eventBus';

export default {
  props: ['goToTab'],
  data() {
    return {
      user: authStore.getUser(),
      activeChallenges: [],
      totalChallenges: CHALLENGES.length,
      totalGames: 0,
      totalApiGames: 0,
      totalPlatforms: 0,
      totalRarities: 0,
      recentGames: [],
      myRecentGames: [],
      popularGames: [],
      recentActivity: [],
      myStats: {
        totalGames: 0,
        totalReviews: 0,
        avgNote: '—'
      },
      Math: Math
    };
  },
  computed: {
    greeting() {
      const hour = new Date().getHours();
      if (hour < 12) return 'Bonjour';
      if (hour < 18) return 'Bon après-midi';
      return 'Bonsoir';
    },
    allChallengesCompleted() {
      return this.activeChallenges.length > 0 && 
             this.activeChallenges.every(c => c.progress.completed);
    },
    completedChallenges() {
      return this.activeChallenges.filter(c => c.progress.completed).length;
    }
  },
  async mounted() {
    await this.loadHomeData();
    
    // Écouter les événements d'ajout de jeu via eventBus
    eventBus.$on('game-added', this.onGameAdded);
  },
  // Rafraîchir quand on revient sur la page
  async activated() {
    console.log('🔄 HomePage activée, rafraîchissement...');
    await this.loadHomeData();
  },
  beforeDestroy() {
    // Nettoyer les listeners
    eventBus.$off('game-added', this.onGameAdded);
  },
  methods: {
    async onGameAdded() {
      console.log('🎉 HomePage: Jeu ajouté détecté, rafraîchissement...');
      await this.loadHomeData();
    },
    async loadHomeData() {
      try {
        console.log('🏠 Chargement HomePage premium...');
        
        // Charger toutes les données en parallèle
        const [games, myCollection, reviews, userDetails, rawgGames] = await Promise.all([
          api.getGames().catch(() => []),
          api.getMyCollection().catch(() => []),
          api.getReviews().catch(() => []),
          api.getCurrentUser().catch(() => null),
          // Jeux depuis l'API publique RAWG (échantillon large pour les stats et les populaires)
          publicGamesApi.searchGames('zelda').catch(() => [])
        ]);
        
        // Filtrer les jeux valides (catalogue complet = jeux du backend)
        const validGames = (games || []).filter(g => 
          g && (g.titre || g.Titre || g.nom || g.Nom)
        );

        // Nombre total de jeux dans l'API publique (échantillon RAWG chargé ici)
        this.totalApiGames = (rawgGames || []).length;

        // Construire une map id -> jeu pour lier avec MA collection
        const allGamesMap = new Map();
        validGames.forEach(game => {
          const id = game.gameId || game.GameId;
          allGamesMap.set(id, game);
        });

        // Jeux réellement possédés (à partir de MA collection)
        const collectionGames = myCollection
          .map(userGame => allGamesMap.get(userGame.gameId))
          .filter(g => !!g);
        
        // Stats : uniquement sur MES jeux
        this.totalGames = collectionGames.length;
        
        const platforms = new Set(
          collectionGames
            .map((g) => g.plateforme || g.Plateforme)
            .filter(p => p && p !== '')
        );
        
        this.totalPlatforms = platforms.size;

        // Mes stats personnelles
        this.myStats.totalGames = myCollection.length;
        this.myStats.totalReviews = reviews.filter(
          r => (r.userId || r.UserId) === Number(this.user.id)
        ).length;
        
        const myReviews = reviews.filter(
          r => (r.userId || r.UserId) === Number(this.user.id)
        );
        if (myReviews.length > 0) {
          const totalNotes = myReviews.reduce((sum, r) => sum + (r.note || r.Note || 0), 0);
          this.myStats.avgNote = (totalNotes / myReviews.length).toFixed(1);
        }

        // Mes jeux récemment ajoutés (depuis MA collection)
        this.myRecentGames = myCollection
          .map(userGame => {
            const gameDetails = allGamesMap.get(userGame.gameId);
            if (!gameDetails) return null;
            
            return {
              id: userGame.gameId,
              title: gameDetails.titre || gameDetails.Titre,
              platform: gameDetails.plateforme || gameDetails.Plateforme,
              dateAdded: userGame.dateAjout
            };
          })
          .filter(g => g !== null)
          .sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded))
          .slice(0, 3);

        // Jeux populaires : basés directement sur l'API publique RAWG pour un contenu riche
        const popularFromApi = (rawgGames || []).slice(0, 10).map(g => ({
          gameId: null,
          GameId: null,
          titre: g.title,
          Titre: g.title,
          plateforme: g.platform || 'Multi',
          Plateforme: g.platform || 'Multi',
          anneeSortie: null,
          AnneeSortie: null,
          imageUrl: g.thumb || null,
          ImageUrl: g.thumb || null
        }));

        this.popularGames = popularFromApi.slice(0, 5);

        // Activité récente (derniers avis de la communauté)
        this.recentActivity = reviews
          .sort((a, b) => {
            const dateA = new Date(a.datePublication || a.DatePublication || 0);
            const dateB = new Date(b.datePublication || b.DatePublication || 0);
            return dateB - dateA;
          })
          .slice(0, 5)
          .map(review => {
            const game = validGames.find(g => (g.gameId || g.GameId) === (review.gameId || review.GameId));
            const username = review.username || review.Username || 'Anonyme';
            const note = review.note || review.Note || 0;
            const date = new Date(review.datePublication || review.DatePublication);
            const timeAgo = this.getTimeAgo(date);
            
            return {
              icon: '⭐',
              message: `${username} a noté "${game ? (game.titre || game.Titre) : 'un jeu'}" ${note}/5`,
              time: timeAgo
            };
          });

        // 🎯 CALCULER LES DÉFIS
        const stats = calculateStats(userDetails, myCollection, myReviews, validGames);
        console.log('📊 Stats calculées:', stats);
        
        // Calculer la progression de chaque défi
        this.activeChallenges = CHALLENGES.map(challenge => {
          const progress = calculateChallengeProgress(challenge, stats);
          
          // Extraire l'emoji du titre
          const emojiMatch = challenge.title.match(/^([\u{1F300}-\u{1F9FF}])/u);
          const emoji = emojiMatch ? emojiMatch[1] : '🎯';
          
          return {
            ...challenge,
            emoji,
            progress
          };
        });
        
        console.log('🎯 Défis actifs:', this.activeChallenges);
        
        // Vérifier et débloquer les trophées
        const newTrophies = checkAndUnlockTrophies(stats);
        if (newTrophies.length > 0) {
          console.log('🏆 Nouveaux trophées débloqués:', newTrophies);
          for (const item of newTrophies) {
            await alert({
              title: '🏆 Trophée Débloqué !',
              message: `${item.trophy.emoji} ${item.trophy.name}\n\n${item.trophy.description}`,
              okButtonText: 'Super !'
            });
          }
        }

      } catch (err) {
        console.error('❌ Erreur chargement HomePage:', err);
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
    getTimeAgo(date) {
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);
      
      if (diffMins < 1) return 'À l\'instant';
      if (diffMins < 60) return `Il y a ${diffMins} min`;
      if (diffHours < 24) return `Il y a ${diffHours}h`;
      if (diffDays < 7) return `Il y a ${diffDays}j`;
      return `Il y a ${Math.floor(diffDays / 7)} sem`;
    },
    viewGameDetails(game) {
      // Préparer l'objet jeu pour GameDetailsPage
      const gameForDetails = {
        gameId: game.id || game.gameId || game.GameId,
        titre: game.title || game.titre || game.Titre,
        plateforme: game.platform || game.plateforme || game.Plateforme,
        anneeSortie: game.anneeSortie || game.AnneeSortie || null,
        rarete: game.rarete || game.Rarete || null,
        imageUrl: game.imageUrl || game.ImageUrl || null
      };
      
      this.$root.selectedGame = gameForDetails;
      
      if (this.goToTab) {
        this.goToTab('game-details');
      }
    }
  }
};
</script>

<style scoped>
/* ===== SCROLL & SCREEN ===== */
.home-scroll {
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
  margin-bottom: 24;
}

.hero-greeting {
  font-size: 16;
  color: #94a3b8;
  margin-bottom: 4;
}

.hero-name {
  font-size: 32;
  font-weight: 800;
  color: #f8fafc;
}

.hero-avatar {
  width: 60;
  height: 60;
  border-radius: 30;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  align-items: center;
  justify-content: center;
}

.avatar-emoji {
  font-size: 32;
}

/* ===== QUICK STATS ===== */
.quick-stats-grid {
  column-gap: 16;
}

.quick-stat-card {
  padding: 20;
  border-radius: 16;
  border-width: 1;
  overflow: hidden;
  align-items: center;
}

.stat-primary {
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(139, 92, 246, 0.1) 100%);
  border-color: #6366f1;
}

.stat-secondary {
  background: linear-gradient(135deg, rgba(251, 191, 36, 0.15) 0%, rgba(245, 158, 11, 0.1) 100%);
  border-color: #fbbf24;
}

.quick-stat-value {
  font-size: 32;
  font-weight: 800;
  color: #f8fafc;
  margin-bottom: 4;
  text-align: center;
}

.quick-stat-label {
  font-size: 13;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5;
  text-align: center;
}

.quick-stat-icon {
  font-size: 32;
  margin-top: 4;
  opacity: 0.8;
  text-align: center;
}

/* ===== ACTIONS ===== */
.actions-section {
  padding: 24 24 32 24;
}

.action-grid {
  column-gap: 16;
}

.action-btn-modern {
  font-size: 16;
  font-weight: 700;
  border-radius: 16;
  padding: 18;
  border-width: 2;
  text-align: center;
}

.btn-explore {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: #ffffff;
  border-color: #6366f1;
}

.btn-collection {
  background-color: #0f172a;
  color: #ffffff;
  border-color: #334155;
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
}

.section-count {
  font-size: 20;
  font-weight: 700;
  color: #6366f1;
  padding: 6 12;
  background-color: rgba(99, 102, 241, 0.15);
  border-radius: 999;
}

.section-link {
  font-size: 14;
  font-weight: 600;
  color: #6366f1;
  text-decoration: underline;
}

/* ===== HORIZONTAL SCROLL (Mes ajouts récents) ===== */
.horizontal-scroll {
  height: 140;
}

.horizontal-list {
  padding-right: 24;
}

.recent-game-card {
  width: 120;
  margin-right: 16;
  padding: 16;
  background-color: #0f172a;
  border-radius: 16;
  border-width: 1;
  border-color: #1e293b;
  align-items: center;
}

.recent-game-icon {
  margin-bottom: 12;
  align-items: center;
  justify-content: center;
}

.game-icon-large {
  font-size: 48;
  text-align: center;
}

.recent-game-title {
  font-size: 13;
  font-weight: 700;
  color: #f8fafc;
  text-align: center;
  margin-bottom: 6;
}

.recent-game-platform {
  font-size: 11;
  color: #94a3b8;
  text-align: center;
}

/* ===== STATS CARD MODERN ===== */
.stats-card-modern {
  background-color: #0f172a;
  border-radius: 16;
  padding: 24;
  border-width: 1;
  border-color: #1e293b;
}

.stat-modern {
  align-items: center;
  padding: 8 0;
}

.stat-border {
  border-left-width: 1;
  border-left-color: #1e293b;
}

.stat-value-modern {
  font-size: 32;
  font-weight: 800;
  color: #f8fafc;
  margin-bottom: 8;
}

.stat-label-modern {
  font-size: 13;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5;
}

/* ===== POPULAR GAMES ===== */
.popular-game-card {
  background-color: #0f172a;
  border-radius: 16;
  padding: 20;
  margin-bottom: 16;
  border-width: 1;
  border-color: #1e293b;
}

.popular-game-content {
  align-items: center;
}

.popular-game-icon {
  font-size: 36;
  margin-right: 16;
  text-align: center;
}

.popular-game-title {
  font-size: 16;
  font-weight: 700;
  color: #f8fafc;
  margin-bottom: 6;
}

.popular-game-meta {
  font-size: 13;
  color: #94a3b8;
}

.popular-game-arrow {
  font-size: 20;
  color: #6366f1;
  font-weight: 700;
}

/* ===== ACTIVITY ===== */
.activity-card {
  background-color: #0f172a;
  border-radius: 12;
  padding: 16;
  margin-bottom: 12;
  border-width: 1;
  border-color: #1e293b;
}

.activity-content {
  align-items: center;
}

.activity-icon {
  font-size: 24;
  margin-right: 16;
  text-align: center;
}

.activity-message {
  font-size: 14;
  color: #f8fafc;
  margin-bottom: 4;
}

.activity-time {
  font-size: 12;
  color: #64748b;
}

/* ===== DÉFIS PREMIUM ===== */
.challenges-count-modern {
  font-size: 13;
  font-weight: 700;
  color: #6366f1;
  padding: 6 12;
  background-color: rgba(99, 102, 241, 0.15);
  border-radius: 999;
}

.challenge-card-premium {
  background-color: #0f172a;
  border-radius: 16;
  padding: 24;
  margin-bottom: 20;
  border-width: 2;
  border-color: #1e293b;
}

.challenge-completed {
  border-color: #22c55e;
  background: linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(15, 23, 42, 1) 100%);
}

.challenge-emoji-premium {
  font-size: 42;
  margin-right: 20;
  text-align: center;
}

.challenge-title-premium {
  font-size: 17;
  font-weight: 700;
  color: #f8fafc;
  margin-bottom: 8;
}

.challenge-desc-premium {
  font-size: 14;
  color: #94a3b8;
  margin-bottom: 16;
}

.progress-container {
  margin-top: 12;
}

.progress-bar-bg {
  height: 8;
  background-color: #1e293b;
  border-radius: 999;
  overflow: hidden;
  margin-bottom: 8;
}

.progress-bar-fill {
  height: 8;
  background: linear-gradient(90deg, #8b5cf6 0%, #6366f1 100%);
  border-radius: 999;
}

.progress-text-premium {
  font-size: 12;
  font-weight: 600;
  color: #64748b;
  text-align: left;
}

.challenge-reward-premium {
  align-items: center;
  justify-content: center;
  margin-left: 12;
}

.challenge-check-premium {
  font-size: 32;
  color: #22c55e;
  font-weight: 700;
}

.xp-badge {
  align-items: center;
  padding: 8 12;
  background: linear-gradient(135deg, rgba(251, 191, 36, 0.2) 0%, rgba(245, 158, 11, 0.15) 100%);
  border-radius: 12;
  border-width: 1;
  border-color: #fbbf24;
}

.challenge-xp-premium {
  font-size: 18;
  font-weight: 800;
  color: #fbbf24;
  margin-bottom: 2;
}

.xp-label {
  font-size: 12;
  color: #fbbf24;
  text-transform: uppercase;
  letter-spacing: 0.5;
}

.all-completed-premium {
  padding: 32;
  align-items: center;
  background: linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(6, 182, 212, 0.1) 100%);
  border-radius: 16;
  border-width: 2;
  border-color: #22c55e;
}

.completed-emoji-premium {
  font-size: 48;
  margin-bottom: 16;
}

.completed-text-premium {
  font-size: 18;
  font-weight: 700;
  color: #22c55e;
  margin-bottom: 8;
}

.completed-subtext-premium {
  font-size: 14;
  color: #94a3b8;
}

/* ===== FOOTER ===== */
.footer-spacer {
  height: 24;
}
</style>
