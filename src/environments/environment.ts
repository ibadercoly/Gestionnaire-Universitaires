export const environment = {
  production: false,
  /**
   * Préfixe ajouté devant chaque chemin d'API (ex. '/api/auth'). Vide par défaut : l'app suppose
   * une API same-origin, ce qui est nécessaire pour que le cookie de session HttpOnly soit
   * transmis automatiquement par le navigateur (voir AuthService). Ne jamais y placer une URL
   * absolue cross-origin sans revoir toute la stratégie CORS/cookies de l'authentification.
   */
  apiUrl: ''
};
