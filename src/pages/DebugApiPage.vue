<template>
  <ScrollView class="debug-scroll">
    <StackLayout class="screen">
      <StackLayout class="header-section">
        <Button text="← Retour" class="btn-back" @tap="goBack" />
        <Label text="🔍 Debug API Ajout" class="page-title" />
      </StackLayout>

      <!-- Test complet -->
      <StackLayout class="section">
        <Label text="Test d'ajout à la collection" class="section-title" />
        
        <Label text="GameId à tester:" class="label" />
        <TextField v-model="testGameId" hint="Ex: 1" keyboardType="number" class="input" />
        
        <Label text="Note (1-5):" class="label" />
        <TextField v-model="testNote" hint="Ex: 5" keyboardType="number" class="input" />
        
        <Button text="🧪 TESTER L'AJOUT" class="btn-test" @tap="testAddition" />
      </StackLayout>

      <!-- Résultats détaillés -->
      <StackLayout class="section" v-if="testResult">
        <Label text="📊 Résultats" class="section-title" />
        
        <StackLayout :class="['result-box', testResult.success ? 'success' : 'error']">
          <Label :text="testResult.success ? '✅ SUCCÈS' : '❌ ERREUR'" class="result-status" />
          
          <Label text="Status HTTP:" class="result-label" />
          <Label :text="testResult.status || 'N/A'" class="result-value" />
          
          <Label text="Message:" class="result-label" />
          <Label :text="testResult.message" class="result-value" textWrap="true" />
          
          <Label v-if="testResult.details" text="Détails:" class="result-label" />
          <Label v-if="testResult.details" :text="testResult.details" class="result-details" textWrap="true" />
        </StackLayout>
      </StackLayout>

      <!-- Données envoyées -->
      <StackLayout class="section" v-if="sentData">
        <Label text="📤 Données envoyées" class="section-title" />
        <StackLayout class="code-box">
          <Label :text="sentData" class="code-text" textWrap="true" />
        </StackLayout>
      </StackLayout>

      <!-- URL testée -->
      <StackLayout class="section" v-if="testedUrl">
        <Label text="🌐 URL testée" class="section-title" />
        <Label :text="testedUrl" class="url-text" textWrap="true" />
      </StackLayout>

      <!-- Logs console -->
      <StackLayout class="section" v-if="logs.length > 0">
        <Label text="📝 Logs" class="section-title" />
        <StackLayout v-for="(log, index) in logs" :key="index" class="log-item">
          <Label :text="log" class="log-text" textWrap="true" />
        </StackLayout>
      </StackLayout>

      <!-- Solution -->
      <StackLayout class="section" v-if="testResult && !testResult.success">
        <Label text="💡 Solutions possibles" class="section-title" />
        
        <StackLayout class="solution-box">
          <Label v-if="testResult.status === 404" text="❌ Erreur 404 - Route non trouvée" class="solution-title" />
          <Label v-if="testResult.status === 404" text="1. Le contrôleur UserGamesController n'est pas compilé
2. Redémarre le backend avec: docker compose up --build
3. Vérifie que le contrôleur existe dans backend/api/ProjetSecret/Controllers/" class="solution-text" textWrap="true" />
          
          <Label v-if="testResult.status === 400" text="❌ Erreur 400 - Données invalides" class="solution-title" />
          <Label v-if="testResult.status === 400" text="1. Le GameId n'existe peut-être pas
2. Le format des données est incorrect
3. Vérifie les logs backend: docker compose logs -f" class="solution-text" textWrap="true" />
          
          <Label v-if="testResult.status === 401" text="❌ Erreur 401 - Non autorisé" class="solution-title" />
          <Label v-if="testResult.status === 401" text="1. Tu n'es pas connecté
2. Le token a expiré
3. Reconnecte-toi à l'app" class="solution-text" textWrap="true" />
        </StackLayout>
      </StackLayout>
    </StackLayout>
  </ScrollView>
</template>

<script>
import { api } from '../services/api';
import { authStore } from '../store/auth';

export default {
  props: ['goToTab'],
  data() {
    return {
      testGameId: '1',
      testNote: '5',
      testResult: null,
      sentData: '',
      testedUrl: '',
      logs: []
    };
  },
  methods: {
    goBack() {
      if (this.goToTab) {
        this.goToTab('api-test');
      }
    },
    
    log(message) {
      const time = new Date().toLocaleTimeString();
      this.logs.push(`[${time}] ${message}`);
      console.log(`[DEBUG] ${message}`);
    },
    
    async testAddition() {
      this.testResult = null;
      this.sentData = '';
      this.testedUrl = '';
      this.logs = [];
      
      try {
        const gameId = parseInt(this.testGameId);
        const note = this.testNote ? parseInt(this.testNote) : null;
        
        this.log(`Début du test - GameId: ${gameId}, Note: ${note}`);
        
        // Vérifier l'authentification
        const user = authStore.getUser();
        const token = authStore.getToken();
        this.log(`User: ${user?.username || 'N/A'}, Token: ${token ? 'Présent' : 'Absent'}`);
        
        // Préparer les données
        const data = {
          GameId: gameId,
          NotePerso: note
        };
        
        this.sentData = JSON.stringify(data, null, 2);
        this.testedUrl = 'http://10.0.2.2:8080/api/usergames';
        
        this.log('Envoi de la requête POST...');
        
        // Faire l'appel
        const result = await api.addToCollection(gameId, note);
        
        this.log('✅ Requête réussie !');
        this.log(`Résultat: ${JSON.stringify(result)}`);
        
        this.testResult = {
          success: true,
          status: 200,
          message: 'Jeu ajouté avec succès !',
          details: JSON.stringify(result, null, 2)
        };
        
      } catch (error) {
        this.log(`❌ Erreur: ${error.message}`);
        
        // Extraire le code d'erreur HTTP
        let status = 'N/A';
        if (error.message.includes('404')) status = 404;
        else if (error.message.includes('400')) status = 400;
        else if (error.message.includes('401')) status = 401;
        else if (error.message.includes('409')) status = 409;
        
        this.testResult = {
          success: false,
          status: status,
          message: error.message,
          details: error.stack || error.toString()
        };
      }
    }
  }
};
</script>

<style scoped>
.debug-scroll {
  background-color: #020617;
}

.screen {
  padding: 0;
  background-color: #020617;
}

.header-section {
  padding: 24;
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
}

.section {
  padding: 0 24 24 24;
}

.section-title {
  font-size: 12;
  font-weight: 700;
  color: #64748b;
  margin-bottom: 16;
  text-transform: uppercase;
  letter-spacing: 1.2;
}

.label {
  font-size: 14;
  font-weight: 600;
  color: #94a3b8;
  margin-bottom: 8;
}

.input {
  font-size: 15;
  padding: 14;
  margin-bottom: 16;
  border-radius: 10;
  background-color: #0f172a;
  color: #f8fafc;
  border-width: 1;
  border-color: #1e293b;
}

.btn-test {
  font-size: 16;
  font-weight: 700;
  padding: 18;
  border-radius: 12;
  background: linear-gradient(135deg, #22d3ee 0%, #0891b2 100%);
  color: #020617;
  border-width: 0;
}

.result-box {
  border-radius: 12;
  padding: 16;
  border-width: 2;
}

.result-box.success {
  background-color: #052e16;
  border-color: #10b981;
}

.result-box.error {
  background-color: #450a0a;
  border-color: #ef4444;
}

.result-status {
  font-size: 18;
  font-weight: 900;
  margin-bottom: 16;
}

.result-box.success .result-status {
  color: #10b981;
}

.result-box.error .result-status {
  color: #ef4444;
}

.result-label {
  font-size: 12;
  font-weight: 700;
  color: #64748b;
  margin-top: 12;
  margin-bottom: 6;
}

.result-value {
  font-size: 14;
  font-weight: 600;
  color: #f8fafc;
}

.result-details {
  font-size: 12;
  color: #94a3b8;
  font-family: monospace;
}

.code-box {
  background-color: #0f172a;
  border-radius: 10;
  padding: 16;
  border-width: 1;
  border-color: #1e293b;
}

.code-text {
  font-size: 12;
  color: #22d3ee;
  font-family: monospace;
}

.url-text {
  font-size: 12;
  color: #a5b4fc;
  font-family: monospace;
  background-color: #0f172a;
  border-radius: 10;
  padding: 12;
  border-width: 1;
  border-color: #1e293b;
}

.log-item {
  background-color: #0f172a;
  border-radius: 8;
  padding: 10;
  margin-bottom: 6;
  border-left-width: 3;
  border-left-color: #3b82f6;
}

.log-text {
  font-size: 11;
  color: #94a3b8;
  font-family: monospace;
}

.solution-box {
  background-color: #0f172a;
  border-radius: 12;
  padding: 16;
  border-width: 1;
  border-color: #fbbf24;
}

.solution-title {
  font-size: 14;
  font-weight: 700;
  color: #fbbf24;
  margin-bottom: 12;
}

.solution-text {
  font-size: 13;
  color: #94a3b8;
  line-height: 1.6;
}
</style>


