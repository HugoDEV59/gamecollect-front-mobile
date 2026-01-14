<template>
  <ScrollView class="test-scroll">
    <StackLayout class="screen">
      <!-- Header -->
      <StackLayout class="header-section">
        <Button text="← Retour" class="btn-back" @tap="goBack" />
        <Label text="🧪 Test des API" class="page-title" />
        <Label text="Valide les connexions backend" class="page-subtitle" />
      </StackLayout>

      <!-- Test UserGames -->
      <StackLayout class="section">
        <Label text="Collection (UserGames)" class="section-title" />
        
        <Button text="📋 Récupérer ma collection" class="test-btn" @tap="testGetCollection" />
        <Button text="➕ Ajouter un jeu (ID: 1)" class="test-btn" @tap="testAddToCollection" />
        <Button text="✓ Vérifier si jeu 1 dans collection" class="test-btn" @tap="testCheckCollection" />
        <Button text="🔍 Debug Ajout (Avancé)" class="test-btn-debug" @tap="openDebugPage" />
        
        <StackLayout v-if="collectionResult" class="result-box">
          <Label text="Résultat:" class="result-title" />
          <Label :text="collectionResult" class="result-text" textWrap="true" />
        </StackLayout>
      </StackLayout>

      <!-- Test Reviews -->
      <StackLayout class="section">
        <Label text="Avis (Reviews)" class="section-title" />
        
        <Button text="📋 Récupérer tous les avis" class="test-btn" @tap="testGetReviews" />
        <Button text="⭐ Créer un avis (Jeu 1, Note 5)" class="test-btn" @tap="testCreateReview" />
        
        <StackLayout v-if="reviewResult" class="result-box">
          <Label text="Résultat:" class="result-title" />
          <Label :text="reviewResult" class="result-text" textWrap="true" />
        </StackLayout>
      </StackLayout>

      <!-- Test Games -->
      <StackLayout class="section">
        <Label text="Jeux (Games)" class="section-title" />
        
        <Button text="📋 Récupérer tous les jeux" class="test-btn" @tap="testGetGames" />
        
        <StackLayout v-if="gamesResult" class="result-box">
          <Label text="Résultat:" class="result-title" />
          <Label :text="gamesResult" class="result-text" textWrap="true" />
        </StackLayout>
      </StackLayout>

      <!-- Logs -->
      <StackLayout class="section" v-if="logs.length > 0">
        <Label text="📝 Logs" class="section-title" />
        <StackLayout v-for="(log, index) in logs" :key="index" :class="['log-item', log.type]">
          <Label :text="log.time + ' - ' + log.message" class="log-text" textWrap="true" />
        </StackLayout>
      </StackLayout>

      <StackLayout class="footer-spacer" />
    </StackLayout>
  </ScrollView>
</template>

<script>
import { api } from '../services/api';

export default {
  props: ['goToTab'],
  data() {
    return {
      collectionResult: '',
      reviewResult: '',
      gamesResult: '',
      logs: []
    };
  },
  methods: {
    goBack() {
      if (this.goToTab) {
        this.goToTab('profile');
      }
    },
    log(message, type = 'info') {
      const time = new Date().toLocaleTimeString();
      this.logs.unshift({ time, message, type });
      console.log(`[${type.toUpperCase()}] ${message}`);
    },

    async testGetCollection() {
      try {
        this.log('Récupération de la collection...', 'info');
        const result = await api.getMyCollection();
        this.collectionResult = `✓ ${result.length} jeu(x) dans ta collection`;
        this.log(`✓ ${result.length} jeu(x) trouvé(s)`, 'success');
      } catch (error) {
        this.collectionResult = `✗ Erreur: ${error.message}`;
        this.log(`✗ Erreur: ${error.message}`, 'error');
      }
    },

    async testAddToCollection() {
      try {
        this.log('Ajout du jeu 1 à la collection...', 'info');
        const result = await api.addToCollection(1, 5);
        this.collectionResult = `✓ Jeu ajouté avec succès !`;
        this.log('✓ Jeu ajouté !', 'success');
        console.log('Résultat:', result);
      } catch (error) {
        this.collectionResult = `✗ Erreur: ${error.message}`;
        this.log(`✗ Erreur: ${error.message}`, 'error');
      }
    },

    async testCheckCollection() {
      try {
        this.log('Vérification du jeu 1...', 'info');
        const result = await api.checkIfInCollection(1);
        this.collectionResult = result.inCollection ? 
          `✓ Le jeu 1 est dans ta collection` : 
          `✗ Le jeu 1 n'est pas dans ta collection`;
        this.log(`Résultat: ${result.inCollection}`, 'info');
      } catch (error) {
        this.collectionResult = `✗ Erreur: ${error.message}`;
        this.log(`✗ Erreur: ${error.message}`, 'error');
      }
    },

    async testGetReviews() {
      try {
        this.log('Récupération des avis...', 'info');
        const result = await api.getReviews();
        this.reviewResult = `✓ ${result.length} avis trouvé(s)`;
        this.log(`✓ ${result.length} avis trouvé(s)`, 'success');
      } catch (error) {
        this.reviewResult = `✗ Erreur: ${error.message}`;
        this.log(`✗ Erreur: ${error.message}`, 'error');
      }
    },

    async testCreateReview() {
      try {
        this.log('Création d\'un avis...', 'info');
        const result = await api.createReview(1, 5, 'Test depuis l\'API tester');
        this.reviewResult = `✓ Avis créé avec succès !`;
        this.log('✓ Avis créé !', 'success');
        console.log('Résultat:', result);
      } catch (error) {
        this.reviewResult = `✗ Erreur: ${error.message}`;
        this.log(`✗ Erreur: ${error.message}`, 'error');
      }
    },

    async testGetGames() {
      try {
        this.log('Récupération des jeux...', 'info');
        const result = await api.getGames();
        this.gamesResult = `✓ ${result.length} jeu(x) trouvé(s)`;
        this.log(`✓ ${result.length} jeu(x) trouvé(s)`, 'success');
      } catch (error) {
        this.gamesResult = `✗ Erreur: ${error.message}`;
        this.log(`✗ Erreur: ${error.message}`, 'error');
      }
    },

    openDebugPage() {
      if (this.goToTab) {
        this.goToTab('debug-api');
      }
    }
  }
};
</script>

<style scoped>
.test-scroll {
  background-color: #020617;
}

.screen {
  padding: 0;
  background-color: #020617;
}

.header-section {
  padding: 24;
  background-color: #020617;
}

.btn-back {
  font-size: 15;
  font-weight: 600;
  padding: 12;
  margin-bottom: 16;
  border-radius: 10;
  background-color: #1e293b;
  color: #f8fafc;
  border-width: 1;
  border-color: #334155;
  horizontal-align: left;
  width: 120;
}

.page-title {
  font-size: 28;
  font-weight: 700;
  color: #f8fafc;
  margin-bottom: 8;
}

.page-subtitle {
  font-size: 15;
  color: #94a3b8;
}

.section {
  padding: 0 24 32 24;
}

.section-title {
  font-size: 12;
  font-weight: 700;
  color: #64748b;
  margin-bottom: 16;
  text-transform: uppercase;
  letter-spacing: 1.2;
}

.test-btn {
  font-size: 14;
  font-weight: 600;
  padding: 16;
  margin-bottom: 12;
  border-radius: 12;
  background-color: #1e293b;
  color: #f8fafc;
  border-width: 1;
  border-color: #334155;
}

.test-btn-debug {
  font-size: 14;
  font-weight: 600;
  padding: 16;
  margin-bottom: 12;
  border-radius: 12;
  background-color: #451a03;
  color: #fbbf24;
  border-width: 2;
  border-color: #fbbf24;
}

.result-box {
  background-color: #0f172a;
  border-radius: 12;
  padding: 16;
  margin-top: 12;
  border-width: 1;
  border-color: #1e293b;
}

.result-title {
  font-size: 12;
  font-weight: 700;
  color: #64748b;
  margin-bottom: 8;
  text-transform: uppercase;
}

.result-text {
  font-size: 13;
  color: #f8fafc;
}

.log-item {
  background-color: #0f172a;
  border-radius: 8;
  padding: 12;
  margin-bottom: 8;
  border-left-width: 3;
}

.log-item.info {
  border-left-color: #3b82f6;
}

.log-item.success {
  border-left-color: #10b981;
}

.log-item.error {
  border-left-color: #ef4444;
}

.log-text {
  font-size: 12;
  color: #94a3b8;
  font-family: monospace;
}

.footer-spacer {
  height: 24;
}
</style>

