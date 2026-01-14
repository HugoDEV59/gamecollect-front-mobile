<template>
  <ScrollView class="profile-scroll">
    <StackLayout class="screen">
      <!-- HERO SECTION -->
      <StackLayout class="hero-section">
        <StackLayout class="hero-content">
          <StackLayout class="avatar-container-premium">
            <Label :text="userInitial" class="avatar-text-premium" />
          </StackLayout>
          <Label :text="user.username || 'Utilisateur'" class="hero-name" />
          <Label :text="user.email || ''" class="hero-email" />
          <StackLayout class="role-badge-premium">
            <Label :text="'👑 ' + (user.role || 'User')" class="role-text" />
          </StackLayout>
        </StackLayout>
      </StackLayout>

      <!-- STATS PRINCIPALES -->
      <StackLayout class="section">
        <Label text="📊 Mes statistiques" class="section-title" />
        <GridLayout columns="*, *" rows="auto, auto" class="stats-grid-premium">
          <StackLayout row="0" col="0" class="stat-card-premium stat-primary">
            <Label text="📚" class="stat-emoji" />
            <Label :text="stats.totalGames" class="stat-value-premium" />
            <Label text="Jeux" class="stat-label-premium" />
          </StackLayout>
          <StackLayout row="0" col="1" class="stat-card-premium stat-secondary">
            <Label text="⭐" class="stat-emoji" />
            <Label :text="stats.totalReviews" class="stat-value-premium" />
            <Label text="Avis" class="stat-label-premium" />
          </StackLayout>
          <StackLayout row="1" col="0" class="stat-card-premium stat-accent">
            <Label text="🎮" class="stat-emoji" />
            <Label :text="stats.totalPlatforms" class="stat-value-premium" />
            <Label text="Plateformes" class="stat-label-premium" />
          </StackLayout>
          <StackLayout row="1" col="1" class="stat-card-premium stat-success">
            <Label text="⭐" class="stat-emoji" />
            <Label :text="stats.averageNote.toFixed(1)" class="stat-value-premium" />
            <Label text="Note moy." class="stat-label-premium" />
          </StackLayout>
        </GridLayout>
      </StackLayout>

      <!-- STATS DÉTAILLÉES -->
      <StackLayout class="section" v-if="stats.totalGames > 0">
        <Label text="📈 Détails" class="section-title" />
        <StackLayout class="details-card-premium">
          <GridLayout rows="auto, auto, auto, auto" columns="auto, *" class="details-grid">
            <Label row="0" col="0" text="✅" class="detail-emoji" />
            <StackLayout row="0" col="1" class="detail-item">
              <Label text="Jeux terminés" class="detail-label" />
              <Label :text="stats.completedGames + ' / ' + stats.totalGames" class="detail-value" />
            </StackLayout>
            
            <Label row="1" col="0" text="📚" class="detail-emoji" />
            <StackLayout row="1" col="1" class="detail-item">
              <Label text="Jeux en backlog" class="detail-label" />
              <Label :text="stats.backlogGames + ' / ' + stats.totalGames" class="detail-value" />
            </StackLayout>
            
            <Label row="2" col="0" text="💬" class="detail-emoji" />
            <StackLayout row="2" col="1" class="detail-item">
              <Label text="Avis avec commentaires" class="detail-label" />
              <Label :text="stats.reviewsWithComments + ' / ' + stats.totalReviews" class="detail-value" />
            </StackLayout>
            
            <Label row="3" col="0" text="📅" class="detail-emoji" />
            <StackLayout row="3" col="1" class="detail-item">
              <Label text="Dernier ajout" class="detail-label" />
              <Label :text="stats.lastGameAdded || 'Aucun'" class="detail-value" />
            </StackLayout>
          </GridLayout>
        </StackLayout>
      </StackLayout>

      <!-- TROPHÉES -->
      <StackLayout class="section">
        <GridLayout columns="*, auto" class="section-header">
          <Label col="0" text="🏆 Mes Trophées" class="section-title" />
          <Label
            col="1"
            :text="unlockedTrophies.length + '/' + totalTrophies"
            class="section-count"
          />
        </GridLayout>

        <StackLayout v-if="unlockedTrophies.length === 0" class="empty-state-compact">
          <Label text="🏆" class="empty-emoji-compact" />
          <Label text="Aucun trophée débloqué" class="empty-title-compact" />
          <Label
            text="Continue à jouer pour débloquer des trophées !"
            class="empty-text-compact"
            textWrap="true"
          />
        </StackLayout>

        <GridLayout
          v-else
          :columns="unlockedTrophies.length >= 3 ? '*, *, *' : (unlockedTrophies.length === 2 ? '*, *' : '*')"
          class="trophies-grid"
        >
          <StackLayout
            v-for="(trophy, index) in unlockedTrophies.slice(0, 6)"
            :key="trophy.id"
            :col="index % 3"
            :class="['trophy-card', 'trophy-' + trophy.rarity]"
          >
            <Label :text="trophy.emoji" class="trophy-emoji" />
            <Label :text="trophy.name" class="trophy-name" textWrap="true" />
          </StackLayout>
        </GridLayout>

        <Button
          v-if="unlockedTrophies.length > 6"
          text="Voir tous mes trophées"
          class="btn-see-more-trophies"
        />
      </StackLayout>

      <!-- PARAMÈTRES -->
      <StackLayout class="section">
        <Label text="⚙️ Paramètres" class="section-title" />
        
        <StackLayout class="settings-card-premium">
          <Button
            text="👥 Mes amis"
            class="setting-btn-premium"
            @tap="goToFriends"
          />
          <Button
            text="✏️ Modifier mon profil"
            class="setting-btn-premium"
            @tap="editProfile"
          />
          <Button
            text="🧪 Tester les API"
            class="setting-btn-premium"
            @tap="testApi"
          />
          <Button
            text="🔄 Rafraîchir les données"
            class="setting-btn-premium"
            @tap="refreshData"
            :isEnabled="!loading"
          />
        </StackLayout>
      </StackLayout>

      <!-- INFORMATIONS -->
      <StackLayout class="section">
        <Label text="ℹ️ Informations" class="section-title" />
        <StackLayout class="info-card-premium">
          <GridLayout rows="auto, auto, auto, auto" columns="auto, *" class="info-grid-premium">
            <Label row="0" col="0" text="📅" class="info-emoji-premium" />
            <StackLayout row="0" col="1" class="info-item-premium">
              <Label text="Membre depuis" class="info-label-premium" />
              <Label :text="formatDate(user.dateCreation)" class="info-value-premium" />
            </StackLayout>
            
            <Label row="1" col="0" text="🆔" class="info-emoji-premium" />
            <StackLayout row="1" col="1" class="info-item-premium">
              <Label text="ID utilisateur" class="info-label-premium" />
              <Label :text="'#' + (user.userId || user.id || 'N/A')" class="info-value-premium" />
            </StackLayout>
            
            <Label row="2" col="0" text="🎮" class="info-emoji-premium" />
            <StackLayout row="2" col="1" class="info-item-premium">
              <Label text="Version de l'app" class="info-label-premium" />
              <Label text="GameCollect v1.0.0" class="info-value-premium" />
            </StackLayout>
            
            <Label row="3" col="0" text="🌐" class="info-emoji-premium" />
            <StackLayout row="3" col="1" class="info-item-premium">
              <Label text="Statut API" class="info-label-premium" />
              <Label :text="apiStatus" :class="['info-value-premium', apiStatus === '✅ Connecté' ? 'status-online' : 'status-offline']" />
            </StackLayout>
          </GridLayout>
        </StackLayout>
      </StackLayout>

      <!-- DÉCONNEXION -->
      <StackLayout class="section">
        <Button
          v-if="user.role === 'Admin' || user.role === 'admin'"
          text="👑 Administration"
          class="btn-admin-premium"
          @tap="goToAdmin"
        />
        <Button
          text="🚪 Déconnexion"
          class="btn-logout-premium"
          @tap="logout"
        />
      </StackLayout>

      <!-- Footer spacer -->
      <StackLayout class="footer-spacer" />
    </StackLayout>
  </ScrollView>
</template>

<script>
import { authStore } from '../store/auth';
import { api } from '../services/api';
import { confirm, prompt, alert } from '@nativescript/core';
import { TROPHIES, getUnlockedTrophies } from '../services/achievements';
import { eventBus } from '~/services/eventBus';

export default {
  props: ['goToTab'],
  data() {
    return {
      user: authStore.getUser(),
      stats: {
        totalGames: 0,
        totalReviews: 0,
        totalPlatforms: 0,
        completedGames: 0,
        backlogGames: 0,
        reviewsWithComments: 0,
        averageNote: 0,
        lastGameAdded: null
      },
      unlockedTrophies: [],
      totalTrophies: Object.keys(TROPHIES).length,
      loading: false,
      apiStatus: '⏳ Vérification...'
    };
  },
  computed: {
    userInitial() {
      const username = this.user.username || 'U';
      return username.charAt(0).toUpperCase();
    }
  },
  methods: {
    async onGameAdded() {
      console.log('🎉 ProfilePage: Jeu ajouté détecté, rafraîchissement...');
      await this.loadStats();
    },
    async loadStats() {
      this.loading = true;
      try {
        console.log('📊 Chargement des stats du profil...');
        
        // Charger les trophées débloqués
        const unlockedIds = getUnlockedTrophies();
        this.unlockedTrophies = unlockedIds
          .map(id => TROPHIES[id])
          .filter(t => t !== undefined);
        
        console.log('🏆 Trophées débloqués:', this.unlockedTrophies.length);
        
        // Charger toutes les données en parallèle
        // On récupère tous les avis puis on filtre côté client sur l'utilisateur courant
        const [rawCollection, rawAllReviews, rawAllGames] = await Promise.all([
          api.getMyCollection().catch(() => []),
          api.getReviews().catch(() => []),
          api.getGames().catch(() => [])
        ]);

        // Sécuriser les données reçues (toujours des tableaux)
        const collection = Array.isArray(rawCollection)
          ? rawCollection
          : rawCollection
          ? [rawCollection]
          : [];

        // Avis : on normalise puis on NE GARDE QUE ceux de l'utilisateur courant
        const allReviews = Array.isArray(rawAllReviews)
          ? rawAllReviews
          : rawAllReviews
          ? [rawAllReviews]
          : [];

        const currentUserId = Number(this.user.userId || this.user.id);
        const reviews = allReviews.filter(r => {
          const uid = r.userId || r.UserId;
          return Number(uid) === currentUserId;
        });

        const allGames = Array.isArray(rawAllGames)
          ? rawAllGames
          : rawAllGames
          ? [rawAllGames]
          : [];
        
        // Stats de base
        this.stats.totalGames = collection.length;
        this.stats.totalReviews = reviews.length;
        
        // Avis avec commentaires
        this.stats.reviewsWithComments = reviews.filter(r => {
          const comment = r.commentaire || r.Commentaire || '';
          return comment && comment.trim().length > 0;
        }).length;
        
        // Note moyenne
        if (reviews.length > 0) {
          const sum = reviews.reduce((acc, r) => acc + (r.note || r.Note || 0), 0);
          this.stats.averageNote = sum / reviews.length;
        } else {
          this.stats.averageNote = 0;
        }

        // Jeux \"terminés\" estimés : on considère qu'un jeu est terminé
        // si l'utilisateur lui a donné une note >= 4.
        const completedGameIds = new Set();
        reviews.forEach(r => {
          const note = r.note || r.Note || 0;
          const gameId = r.gameId || r.GameId;
          if (note >= 4 && gameId) {
            completedGameIds.add(gameId);
          }
        });
        this.stats.completedGames = completedGameIds.size;
        this.stats.backlogGames = Math.max(this.stats.totalGames - this.stats.completedGames, 0);
        
        // Plateformes uniques
        const gamesMap = new Map();
        allGames.forEach(game => {
          const id = game.gameId || game.GameId;
          gamesMap.set(id, game);
        });
        
        const platforms = new Set();
        collection.forEach(userGame => {
          const gameDetails = gamesMap.get(userGame.gameId);
          if (gameDetails) {
            const platform = gameDetails.plateforme || gameDetails.Plateforme;
            if (platform) platforms.add(platform);
          }
        });
        this.stats.totalPlatforms = platforms.size;
        
        // Dernier jeu ajouté
        if (collection.length > 0) {
          const sorted = [...collection].sort((a, b) => {
            const dateA = new Date(a.dateAjout || a.DateAjout || 0);
            const dateB = new Date(b.dateAjout || b.DateAjout || 0);
            return dateB - dateA;
          });
          const lastUserGame = sorted[0];
          const lastGameDetails = gamesMap.get(lastUserGame.gameId);
          if (lastGameDetails) {
            this.stats.lastGameAdded = lastGameDetails.titre || lastGameDetails.Titre || 'Inconnu';
          }
        }
        
        console.log('✅ Stats chargées:', this.stats);
      } catch (e) {
        console.error('❌ Erreur chargement stats:', e);
      } finally {
        this.loading = false;
      }
    },
    async checkApiStatus() {
      try {
        await api.getGames();
        this.apiStatus = '✅ Connecté';
      } catch (e) {
        this.apiStatus = '❌ Déconnecté';
      }
    },
    goToFriends() {
      if (this.goToTab) {
        this.goToTab('friends');
      }
    },
    goToAdmin() {
      if (this.goToTab) {
        this.goToTab('admin');
      }
    },
    async editProfile() {
      try {
        // Demander le nouveau pseudo
        const usernameResult = await prompt({
          title: 'Modifier mon profil',
          message: 'Nouveau pseudo',
          okButtonText: 'Valider',
          cancelButtonText: 'Annuler',
          inputType: 'text',
          defaultText: this.user.username || ''
        });
        
        if (!usernameResult.result) return;
        
        const newUsername = usernameResult.text.trim();
        if (!newUsername) {
          await alert({
            title: '❌ Erreur',
            message: 'Le pseudo ne peut pas être vide.',
            okButtonText: 'OK'
          });
          return;
        }
        
        // Demander le nouvel email
        const emailResult = await prompt({
          title: 'Modifier mon profil',
          message: 'Nouvel email',
          okButtonText: 'Valider',
          cancelButtonText: 'Annuler',
          inputType: 'email',
          defaultText: this.user.email || ''
        });
        
        if (!emailResult.result) return;
        
        const newEmail = emailResult.text.trim();
        if (!newEmail) {
          await alert({
            title: '❌ Erreur',
            message: 'L\'email ne peut pas être vide.',
            okButtonText: 'OK'
          });
          return;
        }
        
        // Mettre à jour via l'API
        await api.updateProfile(newUsername, newEmail);
        
        // Rafraîchir les données utilisateur
        this.user = authStore.getUser();
        
        await alert({
          title: '✅ Profil mis à jour !',
          message: `Pseudo : ${newUsername}\nEmail : ${newEmail}`,
          okButtonText: 'Super !'
        });
        
      } catch (e) {
        console.error('❌ Erreur modification profil:', e);
        await alert({
          title: '❌ Erreur',
          message: e.message || 'Impossible de modifier le profil.',
          okButtonText: 'OK'
        });
      }
    },
    async testApi() {
      try {
        await alert({
          title: '🧪 Test des API',
          message: 'Vérification de la connexion au backend...',
          okButtonText: 'OK'
        });
        
        const tests = [];
        
        // Test 1: Get Games
        try {
          const games = await api.getGames();
          tests.push(`✅ Get Games: ${games.length} jeux`);
        } catch (e) {
          tests.push(`❌ Get Games: ${e.message}`);
        }
        
        // Test 2: Get My Collection
        try {
          const collection = await api.getMyCollection();
          tests.push(`✅ Get My Collection: ${collection.length} jeux`);
        } catch (e) {
          tests.push(`❌ Get My Collection: ${e.message}`);
        }
        
        // Test 3: Get Reviews
        try {
          const reviews = await api.getReviews();
          tests.push(`✅ Get Reviews: ${reviews.length} avis`);
        } catch (e) {
          tests.push(`❌ Get Reviews: ${e.message}`);
        }
        
        // Test 4: Get Current User
        try {
          const currentUser = await api.getCurrentUser();
          tests.push(`✅ Get Current User: ${currentUser.username || 'OK'}`);
        } catch (e) {
          tests.push(`❌ Get Current User: ${e.message}`);
        }
        
        await alert({
          title: '🧪 Résultats des tests',
          message: tests.join('\n'),
          okButtonText: 'OK'
        });
        
        // Mettre à jour le statut API
        await this.checkApiStatus();
        
      } catch (e) {
        console.error('❌ Erreur test API:', e);
        await alert({
          title: '❌ Erreur',
          message: 'Impossible de tester les API.',
          okButtonText: 'OK'
        });
      }
    },
    async refreshData() {
      this.loading = true;
      try {
        await this.loadStats();
        await this.checkApiStatus();
        await alert({
          title: '✅ Données rafraîchies !',
          message: 'Toutes les données ont été mises à jour.',
          okButtonText: 'Super !'
        });
      } catch (e) {
        console.error('❌ Erreur rafraîchissement:', e);
        await alert({
          title: '❌ Erreur',
          message: 'Impossible de rafraîchir les données.',
          okButtonText: 'OK'
        });
      } finally {
        this.loading = false;
      }
    },
    async logout() {
      const result = await confirm({
        title: '🚪 Déconnexion',
        message: 'Es-tu sûr de vouloir te déconnecter ?',
        okButtonText: 'Oui',
        cancelButtonText: 'Non'
      });
      
      if (result) {
        authStore.logout();
        console.log('👋 Déconnexion réussie');
      }
    },
    formatDate(dateString) {
      if (!dateString) return 'N/A';
      try {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
      } catch (e) {
        return dateString;
      }
    }
  },
  async mounted() {
    console.log('👤 ProfilePage montée');
    console.log('User:', this.user);
    await this.loadStats();
    await this.checkApiStatus();
    
    // Écouter les événements d'ajout de jeu via eventBus
    eventBus.$on('game-added', this.onGameAdded);
  },
  async activated() {
    console.log('🔄 ProfilePage activée, rafraîchissement...');
    await this.loadStats();
    await this.checkApiStatus();
  },
  beforeDestroy() {
    // Nettoyer les listeners
    eventBus.$off('game-added', this.onGameAdded);
  }
};
</script>

<style scoped>
/* ===== SCROLL & SCREEN ===== */
.profile-scroll {
  background-color: #020617;
}

.screen {
  padding: 0;
  background-color: #020617;
  min-height: 100%;
}

/* ===== HERO SECTION ===== */
.hero-section {
  padding: 32 24;
  background: linear-gradient(180deg, #0f172a 0%, #020617 100%);
  border-bottom-width: 1;
  border-bottom-color: #1e293b;
}

.hero-content {
  align-items: center;
}

.avatar-container-premium {
  width: 120;
  height: 120;
  border-radius: 60;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  align-items: center;
  justify-content: center;
  margin-bottom: 24;
  border-width: 4;
  border-color: rgba(99, 102, 241, 0.3);
}

.avatar-text-premium {
  font-size: 48;
  font-weight: 800;
  color: #ffffff;
  text-align: center;
}

.hero-name {
  font-size: 32;
  font-weight: 800;
  color: #f8fafc;
  text-align: center;
  margin-bottom: 8;
}

.hero-email {
  font-size: 16;
  color: #94a3b8;
  text-align: center;
  margin-bottom: 16;
}

.role-badge-premium {
  padding: 10 20;
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(139, 92, 246, 0.15) 100%);
  border-radius: 999;
  border-width: 2;
  border-color: #6366f1;
  align-items: center;
}

.role-text {
  font-size: 14;
  font-weight: 700;
  color: #a5b4fc;
  text-align: center;
}

/* ===== SECTIONS ===== */
.section {
  padding: 0 24 32 24;
}

.section-title {
  font-size: 20;
  font-weight: 800;
  color: #f8fafc;
  margin-bottom: 20;
}

/* ===== STATS PREMIUM ===== */
.stats-grid-premium {
  row-gap: 16;
  column-gap: 16;
}

.stat-card-premium {
  padding: 24;
  border-radius: 16;
  border-width: 2;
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

.stat-accent {
  background: linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(124, 58, 237, 0.1) 100%);
  border-color: #8b5cf6;
}

.stat-success {
  background: linear-gradient(135deg, rgba(34, 197, 94, 0.15) 0%, rgba(16, 185, 129, 0.1) 100%);
  border-color: #22c55e;
}

.stat-emoji {
  font-size: 32;
  margin-bottom: 12;
  text-align: center;
}

.stat-value-premium {
  font-size: 32;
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

/* ===== DETAILS CARD ===== */
.details-card-premium {
  background-color: #0f172a;
  border-radius: 16;
  padding: 24;
  border-width: 1;
  border-color: #1e293b;
}

.details-grid {
  row-gap: 20;
}

.detail-emoji {
  font-size: 24;
  margin-right: 16;
  vertical-align: top;
}

.detail-item {
  vertical-align: top;
}

.detail-label {
  font-size: 12;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5;
  margin-bottom: 4;
}

.detail-value {
  font-size: 16;
  font-weight: 700;
  color: #f8fafc;
}

/* ===== SETTINGS CARD ===== */
.settings-card-premium {
  background-color: #0f172a;
  border-radius: 16;
  padding: 20;
  border-width: 1;
  border-color: #1e293b;
}

.setting-btn-premium {
  background-color: #1e293b;
  color: #f8fafc;
  padding: 18;
  border-radius: 12;
  font-size: 16;
  font-weight: 600;
  text-align: left;
  margin-bottom: 12;
  border-width: 1;
  border-color: #334155;
}

.setting-btn-premium:last-child {
  margin-bottom: 0;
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

.info-emoji-premium {
  font-size: 24;
  margin-right: 16;
  vertical-align: top;
}

.info-item-premium {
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

.status-online {
  color: #22c55e;
}

.status-offline {
  color: #ef4444;
}

/* ===== TROPHIES ===== */
.trophies-grid {
  column-gap: 12;
  row-gap: 12;
  margin-bottom: 16;
}

.trophy-card {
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

.trophy-emoji {
  font-size: 32;
  margin-bottom: 8;
}

.trophy-name {
  font-size: 12;
  font-weight: 700;
  color: #f8fafc;
  text-align: center;
}

.btn-see-more-trophies {
  background-color: #1e293b;
  color: #6366f1;
  font-size: 14;
  font-weight: 700;
  border-radius: 12;
  padding: 14;
  border-width: 1;
  border-color: #334155;
}

.empty-state-compact {
  padding: 32 16;
  align-items: center;
}

.empty-emoji-compact {
  font-size: 40;
  margin-bottom: 12;
}

.empty-title-compact {
  font-size: 16;
  font-weight: 700;
  color: #f8fafc;
  margin-bottom: 6;
}

.empty-text-compact {
  font-size: 13;
  color: #94a3b8;
  text-align: center;
}

/* ===== LOGOUT BUTTON ===== */
.btn-admin-premium {
  background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
  color: #ffffff;
  padding: 18;
  border-radius: 16;
  font-size: 16;
  font-weight: 700;
  border-width: 0;
  margin-bottom: 12;
}

.btn-logout-premium {
  background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
  color: #ffffff;
  padding: 18;
  border-radius: 16;
  font-size: 16;
  font-weight: 700;
  border-width: 0;
}

/* ===== FOOTER ===== */
.footer-spacer {
  height: 24;
}
</style>
