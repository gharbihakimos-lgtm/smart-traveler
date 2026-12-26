import { Capacitor } from '@capacitor/core';
import { SocialLogin } from '@capgo/capacitor-social-login';

const GOOGLE_SCRIPT = 'https://accounts.google.com/gsi/client';
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();
let scriptPromise;
let nativeGoogleReady = false;

function loadGoogleIdentityServices() {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = GOOGLE_SCRIPT;
      script.async = true;
      script.defer = true;
      script.onload = resolve;
      script.onerror = () => reject(new Error('Impossible de charger la connexion Google.'));
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

export async function signInWithGoogle() {
  if (!CLIENT_ID) {
    const error = new Error('La connexion Google n’est pas configurée pour cette application.');
    error.code = 'auth/not-configured';
    throw error;
  }

  if (Capacitor.isNativePlatform()) {
    if (!nativeGoogleReady) {
      await SocialLogin.initialize({ google: { webClientId: CLIENT_ID } });
      nativeGoogleReady = true;
    }
    const response = await SocialLogin.login({ provider: 'google', options: {} });
    const profile = response.result?.profile;
    if (!profile) throw new Error('Google n’a pas renvoyé le profil du compte.');
    return { user: { displayName: profile.name || profile.email || 'Utilisateur', email: profile.email, photoURL: profile.imageUrl } };
  }

  await loadGoogleIdentityServices();

  const token = await new Promise((resolve, reject) => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: 'openid email profile',
      callback: response => {
        if (response.error || !response.access_token) {
          reject(new Error('La connexion Google a été annulée ou refusée.'));
          return;
        }
        resolve(response.access_token);
      },
      error_callback: () => reject(new Error('La fenêtre de connexion Google n’a pas pu être ouverte.'))
    });
    client.requestAccessToken({ prompt: 'select_account' });
  });

  const response = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Google n’a pas renvoyé le profil du compte.');
  const profile = await response.json();
  return { user: { displayName: profile.name || profile.email, email: profile.email, photoURL: profile.picture } };
}

export async function logOut() {
  return true;
}
