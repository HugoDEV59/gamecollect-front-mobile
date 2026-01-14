<template>
  <ScrollView class="login-scroll">
    <!-- Layout plein écran, structuré en zones -->
    <GridLayout rows="*, auto, auto" class="login-screen">
      <!-- HERO centré verticalement dans la première zone -->
      <StackLayout
        row="0"
        class="hero"
        horizontalAlignment="center"
        verticalAlignment="center"
      >
        <Label text="🎮" class="hero-icon" horizontalAlignment="center" textAlignment="center" />
        <Label text="GameCollect" class="hero-title" horizontalAlignment="center" textAlignment="center" />
        <Label text="Connecte-toi pour gérer ta collection" class="hero-subtitle" textWrap="true" horizontalAlignment="center" textAlignment="center" />
      </StackLayout>

      <!-- FORMULAIRE au centre, avec largeur limitée -->
      <StackLayout row="1" class="center-container">
        <!-- Switch Connexion / Inscription -->
        <GridLayout columns="*, *" class="mode-switch">
          <Button
            col="0"
            :class="['mode-button', mode === 'login' ? 'mode-button--active' : '']"
            text="Connexion"
            @tap="switchMode('login')"
          />
          <Button
            col="1"
            :class="['mode-button', mode === 'register' ? 'mode-button--active' : '']"
            text="Inscription"
            @tap="switchMode('register')"
          />
        </GridLayout>

        <!-- Card du formulaire -->
        <StackLayout class="form-card">
          <Label
            :text="mode === 'login' ? 'Connexion' : 'Créer un compte'"
            class="form-title"
          />

          <!-- Pseudo (inscription uniquement) -->
          <StackLayout v-if="mode === 'register'" class="field">
            <Label text="Pseudo" class="field-label" />
            <TextField
              v-model="username"
              hint="Ex : RetroKing42"
              hintColor="#f8fafc"
              color="#ffffff"
              autocorrect="false"
              autocapitalizationType="none"
              class="field-input"
            />
          </StackLayout>

          <!-- Email -->
          <StackLayout class="field">
            <Label text="Adresse e-mail" class="field-label" />
            <TextField
              v-model="email"
              hint="ton.email@example.com"
              placeholderColor="#ffffff"
              keyboardType="email"
              autocorrect="false"
              autocapitalizationType="none"
              class="field-input"
            />
          </StackLayout>

          <!-- Mot de passe -->
          <StackLayout class="field">
            <Label text="Mot de passe" class="field-label" />
            <TextField
              v-model="password"
              :hint="mode === 'login' ? 'Mot de passe' : 'Au moins 8 caractères'"
              placeholderColor="#ffffff"
              secure="true"
              class="field-input"
            />
          </StackLayout>

          <!-- Confirmation (inscription uniquement) -->
          <StackLayout v-if="mode === 'register'" class="field">
            <Label text="Confirmer le mot de passe" class="field-label" />
            <TextField
              v-model="confirmPassword"
              hint="Répète ton mot de passe"
              placeholderColor="#ffffff"
              secure="true"
              class="field-input"
            />
          </StackLayout>

          <!-- Erreur -->
          <Label
            v-if="error"
            :text="error"
            class="error-text"
            textWrap="true"
          />

          <!-- Bouton principal -->
          <Button
            :text="getButtonText()"
            :class="['submit-button', mode === 'login' ? 'submit-login' : 'submit-register']"
            @tap="handleSubmit()"
            :isEnabled="!loading"
          />

          <!-- Astuce démo -->
          <Label
            v-if="mode === 'login'"
            text="Démo : admin@gamecollect.com / Password123!"
            class="demo-hint"
            textWrap="true"
          />
        </StackLayout>

      </StackLayout>

      <!-- LIEN BASCULE en bas de l'écran -->
      <StackLayout row="2">
        <Label
          v-if="mode === 'login'"
          text="Pas encore de compte ? Crée-en un."
          class="switch-text"
          textWrap="true"
          @tap="switchMode('register')"
        />
        <Label
          v-else
          text="Tu as déjà un compte ? Reviens à la connexion."
          class="switch-text"
          textWrap="true"
          @tap="switchMode('login')"
        />
      </StackLayout>
    </GridLayout>
  </ScrollView>
</template>

<script>
import { api } from '../services/api';

export default {
  props: ['goToTab'],
  data() {
    return {
      email: '',
      password: '',
      username: '',
      confirmPassword: '',
      loading: false,
      error: '',
      mode: 'login'
    };
  },
  methods: {
    switchMode(newMode) {
      this.mode = newMode;
      this.error = '';
      console.log('🔄 Mode:', newMode);
    },

    getButtonText() {
      if (this.loading) {
        return this.mode === 'login' ? '⏳ Connexion...' : '⏳ Création...';
      }
      return this.mode === 'login' ? '🚀 Se connecter' : '✨ Créer mon compte';
    },

    async handleSubmit() {
      if (this.mode === 'login') {
        await this.onLogin();
      } else {
        await this.onRegister();
      }
    },

    async onLogin() {
      this.error = '';
      
      // Validation
      if (!this.email || !this.password) {
        this.error = 'Email et mot de passe requis';
        return;
      }

      this.loading = true;
      try {
        console.log('🔐 Tentative de connexion...');
        await api.login(this.email, this.password);
        console.log('✅ Connexion réussie !');
        
        // Navigation vers l'app
        if (this.goToTab) {
          this.goToTab('home');
        }
      } catch (e) {
        console.error('❌ Erreur login:', e);
        this.error = e.message || 'Connexion impossible';
      } finally {
        this.loading = false;
      }
    },

    async onRegister() {
      this.error = '';
      
      // Validation
      if (!this.username || !this.email || !this.password || !this.confirmPassword) {
        this.error = 'Tous les champs sont requis';
        return;
      }

      if (this.password.length < 8) {
        this.error = 'Mot de passe trop court (min. 8 caractères)';
        return;
      }

      if (this.password !== this.confirmPassword) {
        this.error = 'Les mots de passe ne correspondent pas';
        return;
      }

      this.loading = true;
      try {
        console.log('📝 Tentative d\'inscription...');
        await api.register(this.username, this.email, this.password);
        console.log('✅ Inscription réussie !');
        
        // Navigation vers l'app
        if (this.goToTab) {
          this.goToTab('home');
        }
      } catch (e) {
        console.error('❌ Erreur inscription:', e);
        this.error = e.message || 'Impossible de créer le compte';
      } finally {
        this.loading = false;
      }
    }
  },

  mounted() {
    console.log('🎮 LoginPage montée');
  }
};
</script>

<style scoped>
/* === SCROLL & SCREEN === */
.login-scroll {
  background: linear-gradient(180deg, #020617 0%, #0f172a 100%);
}

.login-screen {
  min-height: 100%;
  padding: 40 24 24 24;
}

/* HERO COMPACT */
.hero {
  margin-bottom: 24;
  align-items: center;
  horizontal-align: center;
}
.hero-icon {
  font-size: 72;
  margin-bottom: 10;
  text-align: center;
  horizontal-align: center;
}
.hero-title {
  font-size: 28;
  font-weight: bold;
  color: #ffffff;
  text-align: center;
  margin-bottom: 4;
}
.hero-subtitle {
  font-size: 16;
  color: #ffffff;
  text-align: center;
  line-height: 22;
}

/* CONTENEUR CENTRAL */
.center-container {
  max-width: 360;
  horizontal-align: center;
}

/* SWITCH MODE SIMPLE */
.mode-switch {
  margin-bottom: 16;
  border-radius: 999;
  background-color: #020617;
  border-width: 1;
  border-color: #1f2937;
}
.mode-button {
  background-color: transparent;
  color: #9ca3af;
  font-weight: 600;
  border-radius: 999;
}
.mode-button--active {
  background-color: #111827;
  color: #60a5fa;
}

/* CARD FORMULAIRE */
.form-card {
  background-color: #020617;
  border-radius: 20;
  padding: 20;
  margin-bottom: 16;
  border-width: 1;
  border-color: #1f2937;
}

.form-title {
  font-size: 18;
  font-weight: 700;
  color: #e5e7eb;
  text-align: center;
  margin-bottom: 16;
}

/* CHAMPS */
.input-group {
  margin-bottom: 14;
}

.input-label {
  font-size: 13;
  font-weight: 600;
  color: #f8fafc;
  margin-bottom: 4;
}

.input-field {
  background-color: #0b1120;
  color: #ffffff;
  padding: 12;
  border-radius: 16;
  font-size: 16;
  border-width: 1;
  border-color: #1f2937;
}

/* ERREUR */
.error-text {
  color: #f97373;
  margin-top: 8;
  margin-bottom: 8;
  text-align: center;
  font-size: 13;
}

/* BOUTON PRINCIPAL */
.submit-button {
  padding: 14;
  border-radius: 999;
  font-size: 18;
  font-weight: bold;
  margin-top: 12;
}

.submit-login {
  background-color: #3b82f6;
  color: #020617;
}

.submit-register {
  background-color: #22c55e;
  color: #020617;
}

.demo-hint {
  font-size: 11;
  color: #f8fafc;
  margin-top: 10;
  text-align: center;
}

/* LIEN BASCULE */
.switch-text {
  margin-top: 8;
  color: #ffffff;
  text-align: center;
  text-decoration: underline;
  font-size: 13;
}
</style>
