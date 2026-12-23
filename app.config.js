// EAS et Expo CLI chargent les variables d'environnement à la résolution de la config.
// Ne jamais coder les clés en dur. Une clé Google Maps SDK Android est distincte de Places REST.
module.exports = ({ config }) => ({
  ...config,
  plugins: [
    ...(config.plugins ?? []),
    ["react-native-maps", {
      ...(process.env.GOOGLE_MAPS_ANDROID_API_KEY
        ? { androidGoogleMapsApiKey: process.env.GOOGLE_MAPS_ANDROID_API_KEY }
        : {}),
    }],
  ],
});
