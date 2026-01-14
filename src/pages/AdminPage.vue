<template>
  <GridLayout rows="auto, *">
    <!-- Header avec bouton retour -->
    <GridLayout row="0" columns="auto, *" class="header-bar">
      <Button col="0" text="←" class="btn-back" @tap="goBack" />
      <Label col="1" text="Administration" class="header-title" />
    </GridLayout>

    <ScrollView row="1">
      <StackLayout class="admin-container">
        <!-- HERO ADMIN -->
        <StackLayout class="admin-hero">
          <Label text="⚙️" class="admin-emoji" />
          <Label text="Panneau Administrateur" class="admin-title" />
          <Label :text="'Connecté en tant que ' + user.username" class="admin-subtitle" />
        </StackLayout>

        <!-- STATISTIQUES GLOBALES -->
        <StackLayout class="admin-section">
          <Label text="📊 Statistiques Globales" class="section-title-admin" />
          
          <GridLayout rows="auto, auto" columns="*, *" class="stats-grid-admin">
            <StackLayout row="0" col="0" class="stat-card-admin">
              <Label text="👥" class="stat-icon-admin" />
              <Label :text="stats.totalUsers" class="stat-value-admin" />
              <Label text="Utilisateurs" class="stat-label-admin" />
            </StackLayout>
            
            <StackLayout row="0" col="1" class="stat-card-admin">
              <Label text="🎮" class="stat-icon-admin" />
              <Label :text="manualGames.length" class="stat-value-admin" />
              <Label text="Jeux manuels" class="stat-label-admin" />
            </StackLayout>
            
            <StackLayout row="1" col="0" class="stat-card-admin">
              <Label text="✍️" class="stat-icon-admin" />
              <Label :text="stats.totalReviews" class="stat-value-admin" />
              <Label text="Avis" class="stat-label-admin" />
            </StackLayout>
            
            <StackLayout row="1" col="1" class="stat-card-admin">
              <Label text="📚" class="stat-icon-admin" />
              <Label :text="stats.totalCollections" class="stat-value-admin" />
              <Label text="Collections" class="stat-label-admin" />
            </StackLayout>
          </GridLayout>
        </StackLayout>

        <!-- ONGLETS -->
        <StackLayout class="tabs-container">
          <GridLayout columns="*, *, *, *" class="tabs-grid">
            <Button 
              col="0" 
              text="Jeux" 
              :class="['tab-btn', activeTab === 'games' ? 'tab-active' : '']"
              @tap="activeTab = 'games'"
            />
            <Button 
              col="1" 
              text="Avis" 
              :class="['tab-btn', activeTab === 'reviews' ? 'tab-active' : '']"
              @tap="activeTab = 'reviews'"
            />
            <Button 
              col="2" 
              text="Users" 
              :class="['tab-btn', activeTab === 'users' ? 'tab-active' : '']"
              @tap="activeTab = 'users'"
            />
            <Button 
              col="3" 
              text="Stats" 
              :class="['tab-btn', activeTab === 'stats' ? 'tab-active' : '']"
              @tap="activeTab = 'stats'"
            />
          </GridLayout>
        </StackLayout>

        <!-- CONTENU DES ONGLETS -->
        
        <!-- ONGLET JEUX -->
        <StackLayout v-if="activeTab === 'games'" class="admin-section">
          <Label text="🎮 Gestion des Jeux Manuels" class="section-title-admin" />
          <Label :text="manualGames.length + ' jeux ajoutés manuellement (sur ' + stats.totalGames + ' total)'" class="section-subtitle-admin" />
          
          <ActivityIndicator v-if="loading" :busy="true" class="loading-admin" />
          
          <StackLayout v-else-if="manualGames.length === 0" class="empty-admin">
            <Label text="📦" class="empty-emoji-admin" />
            <Label text="Aucun jeu manuel" class="empty-text-admin" />
          </StackLayout>
          
          <StackLayout v-else>
            <StackLayout 
              v-for="game in manualGames" 
              :key="game.gameId"
              class="admin-game-card"
            >
              <GridLayout columns="*, auto, auto" class="admin-card-content">
                <StackLayout col="0" class="game-info-admin">
                  <Label :text="game.titre" class="game-title-admin" textWrap="true" />
                  <Label :text="game.plateforme + ' • ' + game.anneeSortie" class="game-meta-admin" />
                  <Label :text="'ID: ' + game.gameId" class="game-id-admin" />
                </StackLayout>
                
                <Button 
                  col="1" 
                  text="✏️" 
                  class="btn-edit-admin"
                  @tap="editGame(game)"
                />
                <Button 
                  col="2" 
                  text="🗑️" 
                  class="btn-delete-admin"
                  @tap="deleteGame(game)"
                />
              </GridLayout>
            </StackLayout>
          </StackLayout>
        </StackLayout>

        <!-- ONGLET AVIS -->
        <StackLayout v-if="activeTab === 'reviews'" class="admin-section">
          <Label text="✍️ Modération des Avis" class="section-title-admin" />
          <Label text="Avis potentiellement inappropriés" class="section-subtitle-admin" />
          
          <ActivityIndicator v-if="loading" :busy="true" class="loading-admin" />
          
          <StackLayout v-else-if="allReviews.length === 0" class="empty-admin">
            <Label text="✅" class="empty-emoji-admin" />
            <Label text="Aucun avis à modérer" class="empty-text-admin" />
          </StackLayout>
          
          <StackLayout v-else>
            <Label 
              v-if="allReviews.length > 20"
              :text="'Affichage des 20 premiers avis (total: ' + allReviews.length + ')'"
              class="section-subtitle-admin"
            />
            <StackLayout 
              v-for="review in allReviews.slice(0, 20)" 
              :key="review.reviewId"
              class="admin-review-card"
            >
              <GridLayout rows="auto, auto" columns="*, auto" class="admin-card-content">
                <StackLayout row="0" col="0" class="review-info-admin">
                  <Label :text="'Par: ' + review.username" class="review-author-admin" />
                  <Label :text="review.gameTitle" class="review-game-admin" />
                  <Label :text="'⭐'.repeat(review.note)" class="review-stars-admin" />
                </StackLayout>
                
                <Button 
                  row="0" 
                  col="1" 
                  text="🗑️" 
                  class="btn-delete-admin"
                  @tap="deleteReview(review)"
                />
                
                <Label 
                  row="1" 
                  col="0" 
                  colSpan="2"
                  :text="review.commentaire || '(Pas de commentaire)'" 
                  class="review-comment-admin" 
                  textWrap="true"
                />
              </GridLayout>
            </StackLayout>
          </StackLayout>
        </StackLayout>

        <!-- ONGLET UTILISATEURS -->
        <StackLayout v-if="activeTab === 'users'" class="admin-section">
          <Label text="👥 Gestion des Utilisateurs" class="section-title-admin" />
          <Label :text="allUsers.length + ' utilisateurs inscrits'" class="section-subtitle-admin" />
          
          <ActivityIndicator v-if="loading" :busy="true" class="loading-admin" />
          
          <StackLayout v-else>
            <StackLayout 
              v-for="usr in allUsers" 
              :key="usr.userId"
              class="admin-user-card"
            >
              <GridLayout columns="auto, *, auto" class="admin-card-content">
                <StackLayout col="0" class="user-avatar-admin" horizontalAlignment="center" verticalAlignment="center">
                  <Label :text="usr.username.charAt(0).toUpperCase()" class="user-avatar-text-admin" />
                </StackLayout>
                
                <StackLayout col="1" class="user-info-admin">
                  <Label :text="usr.username" class="user-name-admin" textWrap="true" />
                  <Label :text="usr.email" class="user-email-admin" textWrap="true" />
                  <Label :text="'Rôle: ' + usr.role" class="user-role-admin" />
                  <Label :text="'Inscrit le: ' + formatDate(usr.dateCreation)" class="user-date-admin" />
                </StackLayout>
                
                <Button 
                  col="2" 
                  v-if="usr.userId !== user.id"
                  text="🚫" 
                  class="btn-ban-admin"
                  @tap="banUser(usr)"
                />
              </GridLayout>
            </StackLayout>
          </StackLayout>
        </StackLayout>

        <!-- ONGLET STATS DÉTAILLÉES -->
        <StackLayout v-if="activeTab === 'stats'" class="admin-section">
          <Label text="📈 Statistiques Détaillées" class="section-title-admin" />
          
          <StackLayout class="detailed-stats">
            <GridLayout columns="*, *" class="detail-stat-row">
              <Label col="0" text="Moyenne jeux/utilisateur:" class="detail-label" />
              <Label col="1" :text="avgGamesPerUser.toFixed(1)" class="detail-value" />
            </GridLayout>
            
            <GridLayout columns="*, *" class="detail-stat-row">
              <Label col="0" text="Moyenne avis/utilisateur:" class="detail-label" />
              <Label col="1" :text="avgReviewsPerUser.toFixed(1)" class="detail-value" />
            </GridLayout>
            
            <GridLayout columns="*, *" class="detail-stat-row">
              <Label col="0" text="Note moyenne globale:" class="detail-label" />
              <Label col="1" :text="globalAvgNote.toFixed(2) + ' / 5'" class="detail-value" />
            </GridLayout>
            
            <GridLayout columns="*, *" class="detail-stat-row">
              <Label col="0" text="Jeux physiques:" class="detail-label" />
              <Label col="1" :text="stats.physicalGames" class="detail-value" />
            </GridLayout>
            
            <GridLayout columns="*, *" class="detail-stat-row">
              <Label col="0" text="Jeux numériques:" class="detail-label" />
              <Label col="1" :text="stats.digitalGames" class="detail-value" />
            </GridLayout>
            
            <GridLayout columns="*, *" class="detail-stat-row">
              <Label col="0" text="Jeux terminés:" class="detail-label" />
              <Label col="1" :text="stats.completedGames" class="detail-value" />
            </GridLayout>
            
            <GridLayout columns="*, *" class="detail-stat-row">
              <Label col="0" text="Amitiés actives:" class="detail-label" />
              <Label col="1" :text="stats.friendships" class="detail-value" />
            </GridLayout>
          </StackLayout>
        </StackLayout>

      </StackLayout>
    </ScrollView>
  </GridLayout>
</template>

<script>
import { authStore } from '~/store/auth';
import { api } from '~/services/api';
import { alert, confirm, prompt } from '@nativescript/core/ui/dialogs';

export default {
  props: ['goToTab'],
  data() {
    return {
      user: authStore.getUser(),
      activeTab: 'games',
      loading: false,
      stats: {
        totalUsers: 0,
        totalGames: 0,
        totalReviews: 0,
        totalCollections: 0,
        physicalGames: 0,
        digitalGames: 0,
        completedGames: 0,
        friendships: 0
      },
      manualGames: [],
      allReviews: [],
      allUsers: []
    };
  },
  computed: {
    avgGamesPerUser() {
      return this.stats.totalUsers > 0 ? this.stats.totalCollections / this.stats.totalUsers : 0;
    },
    avgReviewsPerUser() {
      return this.stats.totalUsers > 0 ? this.stats.totalReviews / this.stats.totalUsers : 0;
    },
    globalAvgNote() {
      if (this.allReviews.length === 0) return 0;
      const sum = this.allReviews.reduce((acc, r) => acc + (r.note || r.Note || 0), 0);
      return sum / this.allReviews.length;
    }
  },
  async mounted() {
    console.log('👑 AdminPage montée');
    console.log('User:', this.user);
    
    // Vérifier que l'utilisateur est admin
    if (this.user.role !== 'Admin' && this.user.role !== 'admin') {
      await alert({
        title: '⛔ Accès Refusé',
        message: 'Vous n\'avez pas les droits d\'administrateur.',
        okButtonText: 'OK'
      });
      this.goBack();
      return;
    }
    
    await this.loadAdminData();
  },
  methods: {
    goBack() {
      this.goToTab('profile');
    },
    
    async loadAdminData() {
      this.loading = true;
      try {
        console.log('📊 Chargement des données admin...');
        
        // Charger toutes les données en parallèle
        const [games, reviews, users, collections] = await Promise.all([
          api.getGames().catch(() => []),
          api.getReviews().catch(() => []),
          api.getAllUsers().catch(() => []),
          api.getAllCollections().catch(() => [])
        ]);
        
        console.log('✅ Données chargées:', {
          games: games.length,
          reviews: reviews.length,
          users: users.length,
          collections: collections.length
        });
        
        // Stats globales
        this.stats.totalGames = games.length;
        this.stats.totalReviews = reviews.length;
        this.stats.totalUsers = Array.isArray(users) ? users.length : 0;
        this.stats.totalCollections = Array.isArray(collections) ? collections.length : 0;
        
        console.log('📊 Stats détaillées:', {
          totalGames: this.stats.totalGames,
          totalReviews: this.stats.totalReviews,
          totalUsers: this.stats.totalUsers,
          totalCollections: this.stats.totalCollections
        });
        
        // Stats détaillées
        this.stats.physicalGames = collections.filter(c => 
          (c.formatPossession || c.FormatPossession) === 'Physique' || 
          !(c.formatPossession || c.FormatPossession)
        ).length;
        
        this.stats.digitalGames = collections.filter(c => 
          (c.formatPossession || c.FormatPossession) === 'Numérique'
        ).length;
        
        this.stats.completedGames = collections.filter(c => 
          (c.statut || c.Statut) === 'completed'
        ).length;
        
        // Jeux manuels (ceux sans imageUrl ou avec un pattern spécifique)
        this.manualGames = games.filter(g => 
          !g.imageUrl || g.imageUrl === '' || g.imageUrl.includes('placeholder')
        );
        
        // Tous les avis avec détails
        const gamesMap = new Map();
        games.forEach(g => gamesMap.set(g.gameId || g.GameId, g));
        
        const usersMap = new Map();
        users.forEach(u => usersMap.set(u.userId || u.UserId, u));
        
        this.allReviews = reviews.map(r => {
          const game = gamesMap.get(r.gameId || r.GameId);
          const user = usersMap.get(r.userId || r.UserId);
          
          return {
            reviewId: r.reviewId || r.ReviewId,
            gameId: r.gameId || r.GameId,
            userId: r.userId || r.UserId,
            username: user ? user.username : 'Inconnu',
            gameTitle: game ? (game.titre || game.Titre) : 'Jeu inconnu',
            note: r.note || r.Note,
            commentaire: r.commentaire || r.Commentaire,
            datePublication: r.datePublication || r.DatePublication
          };
        });
        
        // Tous les utilisateurs
        this.allUsers = users.map(u => ({
          userId: u.userId || u.UserId,
          username: u.username || u.Username,
          email: u.email || u.Email,
          role: u.role || u.Role,
          dateCreation: u.dateCreation || u.DateCreation
        }));
        
        console.log('✅ Jeux manuels:', this.manualGames.length);
        console.log('✅ Avis:', this.allReviews.length);
        console.log('✅ Utilisateurs:', this.allUsers.length);
        
      } catch (error) {
        console.error('❌ Erreur chargement admin:', error);
        await alert({
          title: '❌ Erreur',
          message: 'Impossible de charger les données admin.',
          okButtonText: 'OK'
        });
      } finally {
        this.loading = false;
      }
    },
    
    async editGame(game) {
      const result = await prompt({
        title: 'Modifier le jeu',
        message: `Modifier "${game.titre}"`,
        okButtonText: 'Enregistrer',
        cancelButtonText: 'Annuler',
        defaultText: game.titre,
        inputType: 'text'
      });
      
      if (result.result && result.text.trim()) {
        try {
          const updatedGame = {
            ...game,
            titre: result.text.trim()
          };
          
          await api.updateGame(game.gameId, updatedGame);
          
          await alert({
            title: '✅ Succès',
            message: 'Jeu modifié avec succès.',
            okButtonText: 'OK'
          });
          
          await this.loadAdminData();
        } catch (error) {
          console.error('❌ Erreur modification:', error);
          await alert({
            title: '❌ Erreur',
            message: 'Impossible de modifier le jeu.',
            okButtonText: 'OK'
          });
        }
      }
    },
    
    async deleteGame(game) {
      const result = await confirm({
        title: '⚠️ Confirmer la suppression',
        message: `Êtes-vous sûr de vouloir supprimer "${game.titre}" ?\n\nCette action est irréversible.`,
        okButtonText: 'Oui, supprimer',
        cancelButtonText: 'Annuler'
      });
      
      if (!result) return;
      
      this.loading = true;
      try {
        console.log('🗑️ Suppression jeu ID:', game.gameId);
        await api.deleteGame(game.gameId);
        
        console.log('✅ Jeu supprimé, rechargement...');
        await this.loadAdminData();
        
        await alert({
          title: '✅ Succès',
          message: 'Jeu supprimé avec succès.',
          okButtonText: 'OK'
        });
      } catch (error) {
        console.error('❌ Erreur suppression:', error);
        await alert({
          title: '❌ Erreur',
          message: `Impossible de supprimer le jeu.\n\nErreur: ${error.message || 'Inconnue'}`,
          okButtonText: 'OK'
        });
      } finally {
        this.loading = false;
      }
    },
    
    async deleteReview(review) {
      const result = await confirm({
        title: '⚠️ Modération',
        message: `Supprimer l'avis de ${review.username} sur "${review.gameTitle}" ?\n\n"${review.commentaire || '(Pas de commentaire)'}"`,
        okButtonText: 'Oui, supprimer',
        cancelButtonText: 'Annuler'
      });
      
      if (!result) return;
      
      this.loading = true;
      try {
        console.log('🗑️ Suppression avis ID:', review.reviewId);
        await api.deleteReview(review.reviewId);
        
        console.log('✅ Avis supprimé, rechargement...');
        await this.loadAdminData();
        
        await alert({
          title: '✅ Succès',
          message: 'Avis supprimé avec succès.',
          okButtonText: 'OK'
        });
      } catch (error) {
        console.error('❌ Erreur suppression avis:', error);
        await alert({
          title: '❌ Erreur',
          message: `Impossible de supprimer l'avis.\n\nErreur: ${error.message || 'Inconnue'}`,
          okButtonText: 'OK'
        });
      } finally {
        this.loading = false;
      }
    },
    
    async banUser(usr) {
      const result = await confirm({
        title: '⚠️ Bannir l\'utilisateur',
        message: `Êtes-vous sûr de vouloir bannir "${usr.username}" ?\n\nCette action supprimera son compte.`,
        okButtonText: 'Oui, bannir',
        cancelButtonText: 'Annuler'
      });
      
      if (result) {
        try {
          await api.deleteUser(usr.userId);
          
          await alert({
            title: '✅ Succès',
            message: 'Utilisateur banni avec succès.',
            okButtonText: 'OK'
          });
          
          await this.loadAdminData();
        } catch (error) {
          console.error('❌ Erreur bannissement:', error);
          await alert({
            title: '❌ Erreur',
            message: 'Impossible de bannir l\'utilisateur.',
            okButtonText: 'OK'
          });
        }
      }
    },
    
    formatDate(dateString) {
      if (!dateString) return 'N/A';
      try {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR');
      } catch (e) {
        return dateString;
      }
    }
  }
};
</script>

<style scoped>
/* Header Bar */
.header-bar {
  background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
  padding: 12 16;
  border-bottom-width: 2;
  border-bottom-color: #991b1b;
}

.btn-back {
  background-color: transparent;
  color: #ffffff;
  font-size: 28;
  font-weight: 700;
  width: 50;
  height: 50;
  border-width: 0;
  padding: 0;
  margin-right: 8;
}

.header-title {
  color: #ffffff;
  font-size: 20;
  font-weight: 800;
  vertical-align: center;
  margin-left: 8;
}

/* Couleurs Admin */
.action-bar-admin {
  background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
  color: #ffffff;
}

.admin-container {
  background-color: #0f172a;
  min-height: 100%;
  padding-bottom: 20;
}

/* Hero */
.admin-hero {
  padding: 40 24;
  background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%);
  align-items: center;
  border-bottom-width: 2;
  border-bottom-color: #dc2626;
}

.admin-emoji {
  font-size: 64;
  margin-bottom: 16;
}

.admin-title {
  font-size: 28;
  font-weight: 800;
  color: #f8fafc;
  margin-bottom: 8;
}

.admin-subtitle {
  font-size: 14;
  color: #94a3b8;
}

/* Sections */
.admin-section {
  padding: 24;
  margin-bottom: 16;
}

.section-title-admin {
  font-size: 22;
  font-weight: 800;
  color: #f8fafc;
  margin-bottom: 8;
}

.section-subtitle-admin {
  font-size: 13;
  color: #64748b;
  margin-bottom: 16;
}

/* Stats Grid */
.stats-grid-admin {
  gap: 12;
}

.stat-card-admin {
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  padding: 20;
  border-radius: 16;
  align-items: center;
  border-width: 1;
  border-color: #334155;
}

.stat-icon-admin {
  font-size: 32;
  margin-bottom: 8;
}

.stat-value-admin {
  font-size: 28;
  font-weight: 800;
  color: #dc2626;
  margin-bottom: 4;
}

.stat-label-admin {
  font-size: 12;
  color: #94a3b8;
  text-transform: uppercase;
}

/* Tabs */
.tabs-container {
  padding: 0 24 24 24;
}

.tabs-grid {
  background-color: #1e293b;
  border-radius: 12;
  padding: 4;
}

.tab-btn {
  background-color: transparent;
  color: #64748b;
  font-size: 14;
  font-weight: 700;
  border-radius: 8;
  margin: 4;
  padding: 12;
}

.tab-active {
  background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
  color: #ffffff;
}

/* Cards */
.admin-game-card,
.admin-review-card,
.admin-user-card {
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  padding: 16;
  border-radius: 12;
  margin-bottom: 12;
  border-width: 1;
  border-color: #334155;
}

.admin-card-content {
  align-items: center;
}

.game-info-admin,
.review-info-admin,
.user-info-admin {
  padding-right: 12;
}

.game-title-admin,
.user-name-admin {
  font-size: 16;
  font-weight: 700;
  color: #f8fafc;
  margin-bottom: 4;
}

.game-meta-admin,
.review-game-admin,
.user-email-admin {
  font-size: 13;
  color: #94a3b8;
  margin-bottom: 2;
}

.game-id-admin,
.user-role-admin,
.user-date-admin {
  font-size: 11;
  color: #64748b;
}

.review-author-admin {
  font-size: 14;
  font-weight: 700;
  color: #f59e0b;
  margin-bottom: 4;
}

.review-stars-admin {
  font-size: 16;
  margin-bottom: 8;
}

.review-comment-admin {
  font-size: 13;
  color: #cbd5e1;
  font-style: italic;
  margin-top: 8;
}

/* User Avatar */
.user-avatar-admin {
  width: 50;
  height: 50;
  border-radius: 25;
  background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
  margin-right: 12;
  horizontal-align: center;
  vertical-align: center;
}

.user-avatar-text-admin {
  font-size: 20;
  font-weight: 800;
  color: #ffffff;
  text-align: center;
  vertical-align: center;
}

/* Buttons */
.btn-edit-admin,
.btn-delete-admin,
.btn-ban-admin {
  width: 44;
  height: 44;
  border-radius: 8;
  font-size: 18;
  margin-left: 8;
}

.btn-edit-admin {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: #ffffff;
}

.btn-delete-admin {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: #ffffff;
}

.btn-ban-admin {
  background: linear-gradient(135deg, #64748b 0%, #475569 100%);
  color: #ffffff;
}

/* Loading & Empty */
.loading-admin {
  margin: 40 0;
}

.empty-admin {
  padding: 40 24;
  align-items: center;
}

.empty-emoji-admin {
  font-size: 48;
  margin-bottom: 16;
}

.empty-text-admin {
  font-size: 14;
  color: #64748b;
}

/* Detailed Stats */
.detailed-stats {
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  padding: 20;
  border-radius: 12;
  border-width: 1;
  border-color: #334155;
}

.detail-stat-row {
  padding: 12 0;
  border-bottom-width: 1;
  border-bottom-color: #334155;
}

.detail-stat-row:last-child {
  border-bottom-width: 0;
}

.detail-label {
  font-size: 14;
  color: #94a3b8;
}

.detail-value {
  font-size: 16;
  font-weight: 700;
  color: #dc2626;
  text-align: right;
}
</style>
