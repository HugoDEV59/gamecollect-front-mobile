<template>
  <GridLayout rows="auto, *">
    <!-- Header avec bouton retour -->
    <GridLayout row="0" columns="auto, *" class="header-bar">
      <Button col="0" text="←" class="btn-back" @tap="goBack" />
      <Label col="1" text="👥 Mes Amis" class="header-title" />
    </GridLayout>

    <ScrollView row="1" class="friends-scroll">
      <StackLayout class="screen">
        <!-- HERO SECTION -->
        <StackLayout class="hero-section">
          <GridLayout columns="*, auto, auto" class="hero-header">
            <StackLayout col="0">
              <Label text="Ton réseau" class="page-title" />
              <Label
                :text="friends.length + ' ami' + (friends.length > 1 ? 's' : '') + ' • ' + requests.received.length + ' demande' + (requests.received.length > 1 ? 's' : '')"
                class="page-subtitle"
                textWrap="true"
              />
            </StackLayout>
            <StackLayout col="1" class="stat-badge stat-friends" horizontalAlignment="center" verticalAlignment="center">
              <Label :text="friends.length" class="stat-badge-number" />
            </StackLayout>
            <StackLayout col="2" class="stat-badge stat-requests" horizontalAlignment="center" verticalAlignment="center">
              <Label :text="requests.received.length" class="stat-badge-number" />
            </StackLayout>
          </GridLayout>
        </StackLayout>

        <!-- RECHERCHE D'UTILISATEURS -->
        <StackLayout class="section">
          <Label text="🔍 Rechercher" class="section-title" />
          <StackLayout class="search-card-premium">
            <TextField
              v-model="searchQuery"
              hint="Nom d'utilisateur ou email..."
              placeholderColor="#64748b"
              color="#f8fafc"
              class="search-input-premium"
              @textChange="onSearchTyping"
              @returnPress="onSearch"
            />
            <GridLayout columns="*, auto" class="search-actions">
              <Label
                col="0"
                :text="searchResults.length > 0 ? searchResults.length + ' résultat' + (searchResults.length > 1 ? 's' : '') : ''"
                class="search-count"
              />
              <Button
                col="1"
                text="Rechercher"
                class="btn-search-premium"
                @tap="onSearch"
                :isEnabled="!searchLoading && searchQuery.trim().length >= 2"
              />
            </GridLayout>
          </StackLayout>

          <!-- RÉSULTATS DE RECHERCHE -->
          <StackLayout v-if="searchResults.length > 0" class="search-results-premium">
            <StackLayout
              v-for="user in searchResults"
              :key="user.userId"
              class="user-card-premium"
              @tap="viewUserProfile(user)"
            >
              <GridLayout columns="auto, *, auto" class="user-card-content">
                <StackLayout col="0" class="user-avatar-premium" horizontalAlignment="center" verticalAlignment="center">
                  <Label :text="user.username.charAt(0).toUpperCase()" class="user-avatar-text-premium" />
                </StackLayout>
                <StackLayout col="1" class="user-info-premium">
                  <Label :text="user.username" class="user-name-premium" textWrap="true" />
                  <Label :text="user.totalGames + ' jeu' + (user.totalGames > 1 ? 'x' : '')" class="user-meta-premium" />
                </StackLayout>
                <StackLayout col="2" class="user-action">
                  <Button
                    v-if="user.isFriend"
                    text="✓"
                    class="btn-action-friend"
                    :isEnabled="false"
                  />
                  <Button
                    v-else-if="user.hasPendingRequest"
                    text="⏳"
                    class="btn-action-pending"
                    :isEnabled="false"
                  />
                  <Button
                    v-else
                    text="+"
                    class="btn-action-add"
                    @tap="sendFriendRequest(user.username)"
                  />
                </StackLayout>
              </GridLayout>
            </StackLayout>
          </StackLayout>

          <StackLayout v-else-if="searchPerformed && !searchLoading" class="empty-state-compact">
            <Label text="🔍" class="empty-emoji-compact" />
            <Label text="Aucun utilisateur trouvé" class="empty-title-compact" />
          </StackLayout>
        </StackLayout>

        <!-- DEMANDES REÇUES -->
        <StackLayout class="section" v-if="requests.received.length > 0">
          <GridLayout columns="*, auto" class="section-header">
            <Label col="0" text="📬 Demandes reçues" class="section-title" />
            <StackLayout col="1" class="notification-badge">
              <Label :text="requests.received.length" class="notification-text" />
            </StackLayout>
          </GridLayout>

          <StackLayout
            v-for="request in requests.received"
            :key="request.friendshipId"
            class="request-card-premium"
          >
            <GridLayout columns="auto, *, auto, auto" class="request-content-premium">
              <StackLayout col="0" class="request-avatar" horizontalAlignment="center" verticalAlignment="center">
                <Label :text="request.username.charAt(0).toUpperCase()" class="request-avatar-text" />
              </StackLayout>
              <StackLayout col="1" class="request-info-premium">
                <Label :text="request.username" class="request-name-premium" textWrap="true" />
                <Label :text="'Envoyée ' + formatDate(request.createdAt)" class="request-date" textWrap="true" />
              </StackLayout>
              <Button
                col="2"
                text="✓"
                class="btn-accept-premium"
                @tap="acceptRequest(request.friendshipId)"
              />
              <Button
                col="3"
                text="✕"
                class="btn-decline-premium"
                @tap="declineRequest(request.friendshipId)"
              />
            </GridLayout>
          </StackLayout>
        </StackLayout>

        <!-- DEMANDES ENVOYÉES -->
        <StackLayout class="section" v-if="requests.sent.length > 0">
          <Label text="📤 Demandes envoyées" class="section-title" />
          <StackLayout
            v-for="request in requests.sent"
            :key="request.friendshipId"
            class="sent-card-premium"
          >
            <GridLayout columns="auto, *" class="sent-content">
              <StackLayout col="0" class="sent-avatar" horizontalAlignment="center" verticalAlignment="center">
                <Label :text="request.username.charAt(0).toUpperCase()" class="sent-avatar-text" />
              </StackLayout>
              <StackLayout col="1" class="sent-info">
                <Label :text="request.username" class="sent-name" textWrap="true" />
                <Label text="⏳ En attente de réponse" class="sent-status" textWrap="true" />
              </StackLayout>
            </GridLayout>
          </StackLayout>
        </StackLayout>

        <!-- MES AMIS -->
        <StackLayout class="section">
          <GridLayout columns="*, auto" class="section-header">
            <Label col="0" text="👥 Mes Amis" class="section-title" />
            <Label col="1" :text="friends.length" class="section-count" />
          </GridLayout>

          <StackLayout v-if="loading" class="loading-state-compact">
            <Label text="🔄" class="loading-emoji-compact" />
            <Label text="Chargement..." class="loading-text-compact" />
          </StackLayout>

          <StackLayout v-else-if="friends.length === 0" class="empty-state-premium">
            <Label text="👥" class="empty-emoji-premium" />
            <Label text="Aucun ami pour l'instant" class="empty-title-premium" />
            <Label
              text="Recherche des utilisateurs et ajoute-les comme amis pour partager vos collections !"
              class="empty-text-premium"
              textWrap="true"
            />
          </StackLayout>

          <GridLayout v-else :columns="friends.length > 1 ? '*, *' : '*'" class="friends-grid">
            <StackLayout
              v-for="(friend, index) in friends"
              :key="friend.friendshipId"
              :col="index % 2"
              class="friend-card-premium"
              @tap="viewFriendProfile(friend)"
            >
              <StackLayout class="friend-card-inner">
                <StackLayout class="friend-avatar-large" horizontalAlignment="center" verticalAlignment="center">
                  <Label :text="friend.username.charAt(0).toUpperCase()" class="friend-avatar-text-large" />
                </StackLayout>
                <Label :text="friend.username" class="friend-name-premium" textWrap="true" />
                <Label
                  :text="'Ami depuis ' + formatDateShort(friend.friendsSince || friend.dateInscription)"
                  class="friend-since-premium"
                  textWrap="true"
                />
                <Label text="→" class="friend-arrow-premium" />
              </StackLayout>
            </StackLayout>
          </GridLayout>
        </StackLayout>

        <!-- Footer spacer -->
        <StackLayout class="footer-spacer" />
      </StackLayout>
    </ScrollView>
  </GridLayout>
</template>

<script>
import { api } from '../services/api';
import { alert, action } from '@nativescript/core';

export default {
  props: ['goToTab'],
  data() {
    return {
      friends: [],
      requests: {
        received: [],
        sent: []
      },
      searchQuery: '',
      searchResults: [],
      searchLoading: false,
      searchPerformed: false,
      loading: false
    };
  },
  async mounted() {
    await this.loadFriendsData();
  },
  async activated() {
    console.log('🔄 FriendsPage activée, rafraîchissement...');
    await this.loadFriendsData();
  },
  methods: {
    async loadFriendsData() {
      this.loading = true;
      try {
        console.log('🔄 FriendsPage: Chargement des données...');
        const [friends, requests] = await Promise.all([
          api.getMyFriends().catch((err) => {
            console.error('❌ Erreur getMyFriends:', err);
            return [];
          }),
          api.getFriendRequests().catch((err) => {
            console.error('❌ Erreur getFriendRequests:', err);
            return { received: [], sent: [] };
          })
        ]);

        this.friends = Array.isArray(friends) ? friends : [];
        this.requests = requests || { received: [], sent: [] };
        this.requests.received = Array.isArray(this.requests.received) ? this.requests.received : [];
        this.requests.sent = Array.isArray(this.requests.sent) ? this.requests.sent : [];

        console.log('✅ Amis chargés:', this.friends.length);
        console.log('📋 Liste amis:', this.friends);
        console.log('✅ Demandes reçues:', this.requests.received.length);
        console.log('📋 Détails demandes reçues:', this.requests.received);
        console.log('✅ Demandes envoyées:', this.requests.sent.length);
        console.log('📋 Détails demandes envoyées:', this.requests.sent);
      } catch (error) {
        console.error('❌ Erreur chargement amis:', error);
      } finally {
        this.loading = false;
      }
    },
    onSearchTyping() {
      // Recherche automatique quand l'utilisateur tape (debounced par le composant)
      if (this.searchQuery.trim().length >= 2) {
        // Option: Ajouter un debounce ici pour éviter trop de requêtes
      }
    },
    async onSearch() {
      if (!this.searchQuery || this.searchQuery.trim().length < 2) {
        await alert({
          title: 'ℹ️ Information',
          message: 'Entre au moins 2 caractères pour rechercher.',
          okButtonText: 'OK'
        });
        return;
      }

      console.log('🔎 Début de recherche pour:', this.searchQuery);
      this.searchLoading = true;
      this.searchResults = [];
      this.searchPerformed = true;

      try {
        const results = await api.searchUsers(this.searchQuery.trim());
        this.searchResults = Array.isArray(results) ? results : [];
        
        console.log('🔍 Résultats de recherche reçus:', this.searchResults.length);
        console.log('📋 Détails des résultats:', this.searchResults);
        
        if (this.searchResults.length === 0) {
          await alert({
            title: 'ℹ️ Aucun résultat',
            message: `Aucun utilisateur trouvé pour "${this.searchQuery}".\n\nVérifie l'orthographe ou essaie un autre terme.`,
            okButtonText: 'OK'
          });
        }
      } catch (error) {
        console.error('❌ Erreur recherche:', error);
        await alert({
          title: '❌ Erreur',
          message: `Impossible de rechercher des utilisateurs.\n\nErreur: ${error.message || 'Inconnue'}`,
          okButtonText: 'OK'
        });
      } finally {
        this.searchLoading = false;
        console.log('✅ Recherche terminée');
      }
    },
    async sendFriendRequest(username) {
      try {
        await api.sendFriendRequest(username);
        await alert({
          title: '✅ Demande envoyée !',
          message: `Une demande d'ami a été envoyée à ${username}.`,
          okButtonText: 'OK'
        });
        await this.loadFriendsData();
        // Recharger les résultats de recherche pour mettre à jour les boutons
        await this.onSearch();
      } catch (error) {
        console.error('❌ Erreur envoi demande:', error);
        await alert({
          title: '❌ Erreur',
          message: error.message || 'Impossible d\'envoyer la demande d\'ami.',
          okButtonText: 'OK'
        });
      }
    },
    async acceptRequest(friendshipId) {
      try {
        await api.acceptFriendRequest(friendshipId);
        await alert({
          title: '✅ Ami ajouté !',
          message: 'Cette personne est maintenant ton ami. Vous pouvez consulter vos collections respectives !',
          okButtonText: 'Super !'
        });
        await this.loadFriendsData();
      } catch (error) {
        console.error('❌ Erreur acceptation:', error);
        await alert({
          title: '❌ Erreur',
          message: 'Impossible d\'accepter la demande.',
          okButtonText: 'OK'
        });
      }
    },
    async declineRequest(friendshipId) {
      try {
        const result = await action({
          title: 'Refuser la demande',
          message: 'Es-tu sûr de vouloir refuser cette demande ?',
          cancelButtonText: 'Annuler',
          actions: ['Refuser']
        });

        if (result === 'Refuser') {
          await api.declineFriendRequest(friendshipId);
          await this.loadFriendsData();
        }
      } catch (error) {
        console.error('❌ Erreur refus:', error);
        await alert({
          title: '❌ Erreur',
          message: 'Impossible de refuser la demande.',
          okButtonText: 'OK'
        });
      }
    },
    viewFriendProfile(friend) {
      console.log('👤 Navigation vers profil:', friend.username);
      this.$root.selectedPublicUser = {
        username: friend.username,
        userId: friend.userId
      };
      if (this.goToTab) {
        this.goToTab('public-profile');
      }
    },
    viewUserProfile(user) {
      console.log('👤 Navigation vers profil:', user.username);
      this.$root.selectedPublicUser = {
        username: user.username,
        userId: user.userId
      };
      if (this.goToTab) {
        this.goToTab('public-profile');
      }
    },
    goBack() {
      if (this.goToTab) {
        this.goToTab('profile');
      }
    },
    formatDate(dateString) {
      if (!dateString) return 'N/A';
      try {
        const date = new Date(dateString);
        const now = new Date();
        const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'aujourd\'hui';
        if (diffDays === 1) return 'hier';
        if (diffDays < 7) return `il y a ${diffDays} j`;
        if (diffDays < 30) return `il y a ${Math.floor(diffDays / 7)} sem`;
        if (diffDays < 365) return `il y a ${Math.floor(diffDays / 30)} mois`;
        return `il y a ${Math.floor(diffDays / 365)} an(s)`;
      } catch (e) {
        return dateString;
      }
    },
    formatDateShort(dateString) {
      if (!dateString) return 'N/A';
      try {
        const date = new Date(dateString);
        const now = new Date();
        const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
        
        if (diffDays < 30) return 'récemment';
        if (diffDays < 365) return `${Math.floor(diffDays / 30)} mois`;
        return `${Math.floor(diffDays / 365)} an(s)`;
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

.friends-scroll {
  background-color: #020617;
}

.screen {
  padding: 0;
  min-height: 100%;
}

/* Hero Section */
.hero-section {
  padding: 24 24 32 24;
  background: linear-gradient(180deg, #0f172a 0%, #020617 100%);
  border-bottom-width: 1;
  border-bottom-color: #1e293b;
}

.hero-header {
  align-items: center;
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
}

.stat-badge {
  width: 50;
  height: 50;
  border-radius: 25;
  align-items: center;
  justify-content: center;
  margin-left: 8;
  horizontal-align: center;
  vertical-align: center;
}

.stat-friends {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
}

.stat-requests {
  background: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%);
}

.stat-badge-number {
  font-size: 20;
  font-weight: 800;
  color: #ffffff;
  text-align: center;
  vertical-align: center;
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

/* Search Card Premium */
.search-card-premium {
  background-color: #0f172a;
  border-radius: 16;
  padding: 20;
  border-width: 1;
  border-color: #1e293b;
}

.search-input-premium {
  background-color: #1e293b;
  border-radius: 12;
  padding: 16;
  font-size: 16;
  margin-bottom: 12;
  border-width: 1;
  border-color: #334155;
}

.search-actions {
  align-items: center;
}

.search-count {
  font-size: 13;
  color: #94a3b8;
}

.btn-search-premium {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: #ffffff;
  font-size: 14;
  font-weight: 700;
  border-radius: 12;
  padding: 12 20;
}

/* Search Results */
.search-results-premium {
  margin-top: 16;
}

.user-card-premium {
  background-color: #0f172a;
  border-radius: 16;
  padding: 16;
  margin-bottom: 12;
  border-width: 1;
  border-color: #1e293b;
}

.user-card-content {
  align-items: center;
}

.user-avatar-premium {
  width: 50;
  height: 50;
  border-radius: 25;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  align-items: center;
  justify-content: center;
  margin-right: 16;
  horizontal-align: center;
  vertical-align: center;
}

.user-avatar-text-premium {
  font-size: 20;
  font-weight: 800;
  color: #ffffff;
  text-align: center;
  vertical-align: center;
}

.user-info-premium {
  flex: 1;
}

.user-name-premium {
  font-size: 18;
  font-weight: 700;
  color: #f8fafc;
  margin-bottom: 4;
}

.user-meta-premium {
  font-size: 13;
  color: #94a3b8;
}

.user-action {
  align-items: center;
  justify-content: center;
}

.btn-action-add {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: #ffffff;
  font-size: 20;
  font-weight: 700;
  border-radius: 20;
  width: 40;
  height: 40;
  padding: 0;
}

.btn-action-friend {
  background-color: #10b981;
  color: #ffffff;
  font-size: 18;
  font-weight: 700;
  border-radius: 20;
  width: 40;
  height: 40;
  padding: 0;
}

.btn-action-pending {
  background-color: #f59e0b;
  color: #ffffff;
  font-size: 18;
  font-weight: 700;
  border-radius: 20;
  width: 40;
  height: 40;
  padding: 0;
}

/* Notification Badge */
.notification-badge {
  background-color: #ef4444;
  border-radius: 12;
  padding: 6 12;
}

.notification-text {
  font-size: 14;
  font-weight: 800;
  color: #ffffff;
}

/* Request Cards */
.request-card-premium {
  background-color: #0f172a;
  border-radius: 16;
  padding: 16;
  margin-bottom: 12;
  border-width: 2;
  border-color: #f59e0b;
}

.request-content-premium {
  align-items: center;
}

.request-avatar {
  width: 45;
  height: 45;
  border-radius: 22.5;
  background: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%);
  align-items: center;
  justify-content: center;
  margin-right: 12;
  horizontal-align: center;
  vertical-align: center;
}

.request-avatar-text {
  font-size: 18;
  font-weight: 800;
  color: #ffffff;
  text-align: center;
  vertical-align: center;
}

.request-info-premium {
  flex: 1;
}

.request-name-premium {
  font-size: 16;
  font-weight: 700;
  color: #f8fafc;
  margin-bottom: 4;
}

.request-date {
  font-size: 12;
  color: #94a3b8;
}

.btn-accept-premium {
  background-color: #10b981;
  color: #ffffff;
  font-size: 18;
  font-weight: 700;
  border-radius: 20;
  width: 38;
  height: 38;
  margin-right: 8;
  padding: 0;
}

.btn-decline-premium {
  background-color: #ef4444;
  color: #ffffff;
  font-size: 18;
  font-weight: 700;
  border-radius: 20;
  width: 38;
  height: 38;
  padding: 0;
}

/* Sent Cards */
.sent-card-premium {
  background-color: #0f172a;
  border-radius: 16;
  padding: 16;
  margin-bottom: 12;
  border-width: 1;
  border-color: #1e293b;
}

.sent-content {
  align-items: center;
}

.sent-avatar {
  width: 40;
  height: 40;
  border-radius: 20;
  background: linear-gradient(135deg, #64748b 0%, #475569 100%);
  align-items: center;
  justify-content: center;
  margin-right: 12;
  horizontal-align: center;
  vertical-align: center;
}

.sent-avatar-text {
  font-size: 16;
  font-weight: 800;
  color: #ffffff;
  text-align: center;
  vertical-align: center;
}

.sent-info {
  flex: 1;
}

.sent-name {
  font-size: 15;
  font-weight: 700;
  color: #f8fafc;
  margin-bottom: 4;
}

.sent-status {
  font-size: 12;
  color: #94a3b8;
}

/* Friends Grid */
.friends-grid {
  column-gap: 12;
  row-gap: 12;
}

.friend-card-premium {
  background-color: #0f172a;
  border-radius: 16;
  padding: 20;
  border-width: 2;
  border-color: #6366f1;
  margin-bottom: 12;
}

.friend-card-inner {
  align-items: center;
}

.friend-avatar-large {
  width: 70;
  height: 70;
  border-radius: 35;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  align-items: center;
  justify-content: center;
  margin-bottom: 12;
  horizontal-align: center;
  vertical-align: center;
}

.friend-avatar-text-large {
  font-size: 32;
  font-weight: 800;
  color: #ffffff;
  text-align: center;
  vertical-align: center;
}

.friend-name-premium {
  font-size: 18;
  font-weight: 700;
  color: #f8fafc;
  text-align: center;
  margin-bottom: 4;
}

.friend-since-premium {
  font-size: 12;
  color: #94a3b8;
  text-align: center;
  margin-bottom: 8;
}

.friend-arrow-premium {
  font-size: 24;
  color: #6366f1;
  font-weight: 700;
}

/* Empty States */
.empty-state-premium {
  padding: 48 24;
  align-items: center;
}

.empty-emoji-premium {
  font-size: 48;
  margin-bottom: 16;
}

.empty-title-premium {
  font-size: 18;
  font-weight: 700;
  color: #f8fafc;
  margin-bottom: 8;
}

.empty-text-premium {
  font-size: 14;
  color: #94a3b8;
  text-align: center;
}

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

.loading-state-compact {
  padding: 32 16;
  align-items: center;
}

.loading-emoji-compact {
  font-size: 36;
  margin-bottom: 12;
}

.loading-text-compact {
  font-size: 14;
  color: #94a3b8;
}

.footer-spacer {
  height: 80;
}
</style>
