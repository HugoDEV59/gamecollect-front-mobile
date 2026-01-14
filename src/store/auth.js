import { getString, setString, remove } from '@nativescript/core/application-settings';

const TOKEN_KEY = 'gc_token';
const USERNAME_KEY = 'gc_username';
const ROLE_KEY = 'gc_role';
const USERID_KEY = 'gc_userid';

const listeners = [];

export const authStore = {
  isAuthenticated() {
    return !!getString(TOKEN_KEY);
  },

  getToken() {
    return getString(TOKEN_KEY) || null;
  },

  getUser() {
    return {
      id: getString(USERID_KEY) || null,
      username: getString(USERNAME_KEY) || null,
      role: getString(ROLE_KEY) || 'user'
    };
  },

  login({ token, userId, username, role }) {
    setString(TOKEN_KEY, token);
    setString(USERID_KEY, String(userId));
    setString(USERNAME_KEY, username);
    setString(ROLE_KEY, role || 'user');
    listeners.forEach((fn) => fn());
  },

  logout() {
    remove(TOKEN_KEY);
    remove(USERID_KEY);
    remove(USERNAME_KEY);
    remove(ROLE_KEY);
    listeners.forEach((fn) => fn());
  },

  updateUsername(newUsername) {
    setString(USERNAME_KEY, newUsername);
    listeners.forEach((fn) => fn());
  },

  onAuthChanged(callback) {
    if (typeof callback === 'function') {
      listeners.push(callback);
    }
  }
};



