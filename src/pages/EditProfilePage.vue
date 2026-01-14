<template>
  <ScrollView class="edit-scroll">
    <StackLayout class="screen">
      <!-- Header -->
      <StackLayout class="header">
        <Label text="Modifier mon profil" class="page-title" />
      </StackLayout>

      <!-- Avatar section -->
      <StackLayout class="avatar-section">
        <StackLayout class="avatar-large">
          <Label :text="initials" class="avatar-text-large" />
        </StackLayout>
        <Button text="Changer l'avatar" class="btn-change-avatar" />
      </StackLayout>

      <!-- Form -->
      <StackLayout class="form-section">
        <!-- Username -->
        <StackLayout class="input-group">
          <Label text="Nom d'utilisateur" class="input-label" />
          <TextField
            v-model="formData.username"
            class="input-field"
            hint="Votre pseudo"
            autocorrect="false"
          />
        </StackLayout>

        <!-- Email -->
        <StackLayout class="input-group">
          <Label text="Adresse email" class="input-label" />
          <TextField
            v-model="formData.email"
            class="input-field"
            hint="votre@email.com"
            keyboardType="email"
            autocorrect="false"
            autocapitalizationType="none"
          />
        </StackLayout>

        <!-- Rôle (readonly) -->
        <StackLayout class="input-group">
          <Label text="Rôle" class="input-label" />
          <TextField
            :text="formData.role"
            class="input-field input-readonly"
            isEnabled="false"
          />
          <Label text="Le rôle ne peut pas être modifié" class="input-hint" />
        </StackLayout>

        <!-- Mot de passe section -->
        <StackLayout class="section-divider">
          <Label text="Modifier le mot de passe (optionnel)" class="section-subtitle" />
        </StackLayout>

        <StackLayout class="input-group">
          <Label text="Nouveau mot de passe" class="input-label" />
          <TextField
            v-model="formData.newPassword"
            class="input-field"
            hint="Laisser vide pour ne pas changer"
            secure="true"
          />
        </StackLayout>

        <StackLayout class="input-group">
          <Label text="Confirmer le mot de passe" class="input-label" />
          <TextField
            v-model="formData.confirmPassword"
            class="input-field"
            hint="Confirmer le nouveau mot de passe"
            secure="true"
          />
        </StackLayout>
      </StackLayout>

      <!-- Error message -->
      <Label v-if="errorMessage" :text="errorMessage" class="error-message" textWrap="true" />

      <!-- Success message -->
      <Label v-if="successMessage" :text="successMessage" class="success-message" textWrap="true" />

      <!-- Action buttons -->
      <StackLayout class="action-buttons">
        <Button text="Enregistrer les modifications" class="btn-save" @tap="saveProfile" />
        <Button text="Annuler" class="btn-cancel" @tap="goBack" />
      </StackLayout>

      <!-- Espaceur -->
      <StackLayout height="60" />
    </StackLayout>
  </ScrollView>
</template>

<script>
import { authStore } from '../store/auth';
import { api } from '../services/api';

export default {
  props: ['goToTab'],
  data() {
    const user = authStore.getUser();
    return {
      formData: {
        username: user.username || '',
        email: '',
        role: user.role || 'user',
        newPassword: '',
        confirmPassword: ''
      },
      errorMessage: '',
      successMessage: '',
      userDetails: {}
    };
  },
  computed: {
    initials() {
      const name = this.formData.username || 'GC';
      return name
        .split(' ')
        .map((n) => n.charAt(0))
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
  },
  async mounted() {
    try {
      const currentUser = authStore.getUser();
      if (currentUser && currentUser.id) {
        const details = await api.getUserById(currentUser.id);
        this.userDetails = details || {};
        this.formData.email = details.email || details.Email || '';
        this.formData.username = details.username || details.Username || currentUser.username;
        this.formData.role = details.role || details.Role || currentUser.role;
      }
    } catch (error) {
      this.errorMessage = "Impossible de charger les informations du profil.";
    }
  },
  methods: {
    async saveProfile() {
      this.errorMessage = '';
      this.successMessage = '';

      // Validation
      if (!this.formData.username || !this.formData.email) {
        this.errorMessage = "Le nom d'utilisateur et l'email sont obligatoires.";
        return;
      }

      if (this.formData.newPassword && this.formData.newPassword !== this.formData.confirmPassword) {
        this.errorMessage = "Les mots de passe ne correspondent pas.";
        return;
      }

      try {
        // Simuler la sauvegarde (à implémenter dans l'API plus tard)
        // await api.updateUser(currentUser.id, this.formData);
        
        // Pour l'instant, on update juste le store local
        authStore.updateUsername(this.formData.username);
        
        this.successMessage = "✅ Profil mis à jour avec succès !";
        
        setTimeout(() => {
          this.goBack();
        }, 1500);
      } catch (error) {
        this.errorMessage = "Erreur lors de la mise à jour du profil.";
      }
    },
    goBack() {
      if (this.goToTab) {
        this.goToTab('profile');
      }
    }
  }
};
</script>

<style scoped>
.edit-scroll {
  background-color: #020617;
}

.screen {
  padding: 0;
  background-color: #020617;
}

/* Header */
.header {
  padding: 40 24 32 24;
  background-color: #020617;
}

.page-title {
  font-size: 24;
  font-weight: 700;
  color: #f8fafc;
  text-align: center;
}

/* Avatar section */
.avatar-section {
  padding: 0 24 40 24;
  align-items: center;
}

.avatar-large {
  width: 120;
  height: 120;
  border-radius: 999;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  border-width: 3;
  border-color: #1e293b;
  vertical-align: middle;
  horizontal-align: center;
  margin-bottom: 20;
}

.avatar-text-large {
  font-size: 44;
  font-weight: 700;
  color: #ffffff;
  vertical-align: middle;
  horizontal-align: center;
}

.btn-change-avatar {
  background-color: transparent;
  color: #6366f1;
  font-size: 14;
  font-weight: 600;
  padding: 12;
  border-width: 1;
  border-color: #6366f1;
  border-radius: 999;
  width: 180;
}

/* Form section */
.form-section {
  padding: 0 24;
}

.input-group {
  margin-bottom: 28;
}

.input-label {
  font-size: 13;
  font-weight: 600;
  color: #94a3b8;
  margin-bottom: 10;
  text-transform: uppercase;
  letter-spacing: 0.5;
}

.input-field {
  background-color: #0f172a;
  color: #f8fafc;
  font-size: 16;
  padding: 16 18;
  border-radius: 12;
  border-width: 1;
  border-color: #1e293b;
  placeholder-color: #64748b;
}

.input-readonly {
  opacity: 0.6;
  background-color: #0a0e1a;
}

.input-hint {
  font-size: 12;
  color: #64748b;
  margin-top: 8;
  font-style: italic;
}

.section-divider {
  margin: 32 0 24 0;
}

.section-subtitle {
  font-size: 14;
  font-weight: 600;
  color: #94a3b8;
}

/* Messages */
.error-message {
  background-color: rgba(239, 68, 68, 0.1);
  color: #ef4444;
  font-size: 14;
  padding: 14;
  margin: 0 24 20 24;
  border-radius: 12;
  border-width: 1;
  border-color: #dc2626;
}

.success-message {
  background-color: rgba(34, 197, 94, 0.1);
  color: #22c55e;
  font-size: 14;
  padding: 14;
  margin: 0 24 20 24;
  border-radius: 12;
  border-width: 1;
  border-color: #16a34a;
}

/* Action buttons */
.action-buttons {
  padding: 0 24 20 24;
}

.btn-save {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: #ffffff;
  font-size: 16;
  font-weight: 700;
  border-radius: 12;
  padding: 18;
  margin-bottom: 12;
}

.btn-cancel {
  background-color: transparent;
  color: #94a3b8;
  font-size: 15;
  font-weight: 600;
  border-radius: 12;
  padding: 16;
  border-width: 1;
  border-color: #334155;
}
</style>


