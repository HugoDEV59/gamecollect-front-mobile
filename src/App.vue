<template>
<Page v-if="isAuthenticated">
  <ActionBar :title="currentTabTitle" class="action-bar" />
  
  <GridLayout rows="*, auto">
    <!-- Contenu principal - prend tout l'espace disponible -->
    <GridLayout row="0" class="page-content">
      <HomePage v-if="currentTab === 'home'" :goToTab="goToTab" />
      <GamesPage v-if="currentTab === 'games'" :goToTab="goToTab" />
      <CollectionPage v-if="currentTab === 'collection'" :goToTab="goToTab" />
      <ProfilePage v-if="currentTab === 'profile'" :goToTab="goToTab" />
      <GameDetailsPage v-if="currentTab === 'game-details'" :goToTab="goToTab" />
      <FriendsPage v-if="currentTab === 'friends'" :goToTab="goToTab" />
      <PublicProfilePage v-if="currentTab === 'public-profile'" :goToTab="goToTab" />
      <AdminPage v-if="currentTab === 'admin'" :goToTab="goToTab" />
    </GridLayout>
    
    <!-- Barre de navigation en bas -->
    <GridLayout row="1" columns="*, *, *, *" class="bottom-nav" v-if="!['game-details', 'friends', 'public-profile', 'admin'].includes(currentTab)">
      <StackLayout col="0" @tap="goToTab('home')" :class="['tab-item', currentTab === 'home' ? 'tab-active' : '']">
        <Label text="🏠" class="tab-icon" />
        <Label text="Accueil" class="tab-label" />
      </StackLayout>
      <StackLayout col="1" @tap="goToTab('games')" :class="['tab-item', currentTab === 'games' ? 'tab-active' : '']">
        <Label text="🎮" class="tab-icon" />
        <Label text="Jeux" class="tab-label" />
      </StackLayout>
      <StackLayout col="2" @tap="goToTab('collection')" :class="['tab-item', currentTab === 'collection' ? 'tab-active' : '']">
        <Label text="💾" class="tab-icon" />
        <Label text="Collection" class="tab-label" />
      </StackLayout>
      <StackLayout col="3" @tap="goToTab('profile')" :class="['tab-item', currentTab === 'profile' ? 'tab-active' : '']">
        <Label text="👤" class="tab-icon" />
        <Label text="Profil" class="tab-label" />
      </StackLayout>
    </GridLayout>
  </GridLayout>
</Page>
  
  <Page v-else>
    <LoginPage :goToTab="goToTab" />
  </Page>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import LoginPage from './pages/LoginPage.vue';
import HomePage from './pages/HomePage.vue';
import GamesPage from './pages/GamesPage.vue';
import CollectionPage from './pages/CollectionPage.vue';
import ProfilePage from './pages/ProfilePage.vue';
import GameDetailsPage from './pages/GameDetailsPage.vue';
import FriendsPage from './pages/FriendsPage.vue';
import PublicProfilePage from './pages/PublicProfilePage.vue';
import AdminPage from './pages/AdminPage.vue';
import { authStore } from './store/auth';

export default {
  components: {
    LoginPage,
    HomePage,
    GamesPage,
    CollectionPage,
    ProfilePage,
    GameDetailsPage,
    FriendsPage,
    PublicProfilePage,
    AdminPage
  },
  setup() {
    const isAuthenticated = ref(authStore.isAuthenticated());
    const currentTab = ref('home');

    const currentTabTitle = computed(() => {
      const titles = {
        home: '🏠 Accueil',
        games: '🎮 Jeux',
        collection: '💾 Collection',
        profile: '👤 Profil',
        'game-details': '🎮 Détails du jeu',
        'friends': '👥 Mes Amis',
        'public-profile': '👤 Profil Public',
        'admin': '👑 Administration'
      };
      return titles[currentTab.value] || 'GameCollect';
    });

    // Écouter les changements d'authentification
    authStore.onAuthChanged(() => {
      isAuthenticated.value = authStore.isAuthenticated();
      console.log('🔐 Auth changed:', isAuthenticated.value);
    });

    const goToTab = (tabName) => {
      console.log('📱 Navigation vers:', tabName);
      currentTab.value = tabName;
    };

    onMounted(() => {
      console.log('🚀 GameCollect App Started');
      console.log('📱 Version: 1.0.0');
      console.log('🔐 Authenticated:', isAuthenticated.value);
    });

    return {
      isAuthenticated,
      currentTab,
      currentTabTitle,
      goToTab
    };
  }
};
</script>

<style scoped>
.action-bar {
  background-color: #0f172a;
  color: #f8fafc;
}

.page-content {
  background-color: #020617;
}

.bottom-nav {
  background-color: #0f172a;
  border-top-width: 1;
  border-top-color: #1e293b;
  padding: 8;
  height: 70;
}

.tab-item {
  padding: 8;
  text-align: center;
  vertical-align: middle;
}

.tab-icon {
  font-size: 24;
  text-align: center;
  color: #64748b;
  margin-bottom: 4;
}

.tab-label {
  font-size: 10;
  text-align: center;
  color: #64748b;
}

.tab-active .tab-icon,
.tab-active .tab-label {
  color: #6366f1;
  font-weight: bold;
}
</style>
