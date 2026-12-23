# Démonstration SkyScent hors Expo Go

Ce guide prépare une build EAS de distribution interne. La configuration ne publie rien et ne crée aucun certificat ni compte. Avant de générer une build, confirmer que les identifiants `com.loun0009.skyscent` correspondent au projet EAS existant (ou les remplacer par les identifiants déjà enregistrés). Ne jamais changer un identifiant d'une app publiée sans plan de migration.

## Prérequis
- Node.js compatible avec SDK 58 ; dépendances et tests validés.
- Compte Expo lié au projet EAS existant, accès au dashboard.
- Pour un iPhone physique : adhésion Apple Developer Program et appareil enregistré. EAS peut compiler depuis Windows ; Xcode ne fonctionne que sous macOS. Pour Android : un APK interne peut être installé sans abonnement Google Play.
- Définir les cinq variables de `.env.example` préfixées `EXPO_PUBLIC_` dans l'environnement EAS `preview` (pas dans Git), plus `GOOGLE_MAPS_ANDROID_API_KEY` pour un build Android. Cette dernière doit être une clé distincte autorisée uniquement pour Maps SDK for Android, restreinte à l'identifiant de l'application et au certificat de signature. Apple Plans ne requiert pas de clé Google Maps iOS.
- Les clés `EXPO_PUBLIC_` restent lisibles dans le binaire : seules les clés publiques prévues pour les clients (Supabase publishable/anon avec RLS) doivent y figurer. Restreindre et plafonner les clés météo/Places ; privilégier un proxy serveur pour les API payantes avant distribution publique. Ne jamais embarquer de clé Supabase service_role.

## Contrôles
```sh
npm ci
npx expo install --check
npx tsc --noEmit
npm test -- --runInBand
npx expo-doctor
npx eas-cli@latest whoami
npx eas-cli@latest project:info
```

Une fois les clés, identifiants et droits confirmés :
```sh
# Android, APK autonome :
npx eas-cli@latest build --platform android --profile preview
# iPhone, seulement avec équipe Apple autorisée et appareil enregistré :
npx eas-cli@latest device:create
npx eas-cli@latest build --platform ios --profile preview
```
La build `preview` contient le code JS et ne nécessite ni Expo Go ni Metro. Installer depuis le lien EAS sur le téléphone. Aucune build n'a été lancée lors de la préparation du guide.

## Recette sur téléphone
- Ouvrir sans serveur Metro; vérifier connexion et réouverture de la session.
- Catalogue 607 références ; recherche et demande de parfum absent, doublon de demande ; rafraîchissement manuel et navigation accueil/catalogue avec réseau ensuite coupé.
- Refuser la localisation, rechercher une ville, contrôler la météo et les suggestions, puis revenir au GPS ; tester les modes clair/sombre.
- Fermer totalement et relancer : conserver la session ; se déconnecter et vérifier que la session ne revient pas.
- Ajouter/retirer un favori et un parfum de collection, enregistrer un port, consulter l'historique. Contrôler aussi les cinq étapes du nouveau profil, l'édition du profil, les raccourcis et les états de chargement/vide des favoris, historique, statistiques et paramètres, dans les deux thèmes.
- Tester carte/points d'intérêt, erreurs de réseau et notification locale planifiée.

## Avant toute publication publique
Vérifier les licences des photos de parfums et les conditions applicables de Google Places (selon région de facturation et contrat, les résultats Places ne sont pas nécessairement autorisés à être affichés sur une carte ; les conditions EEE sont particulièrement restrictives). Envisager une autre source de points d'intérêt licenciée ou un composant autorisé. Vérifier également l'usage des clés et les limites de facturation, les dépendances résiduelles et le stockage durable de session. Ne pas confondre une build de démonstration privée avec une validation de publication App Store.

Sources : [EAS internal distribution](https://docs.expo.dev/build/internal-distribution/), [Expo SDK 58 / react-native-maps](https://docs.expo.dev/versions/v58.0.0/sdk/map-view/), [EAS environment variables](https://docs.expo.dev/eas/environment-variables/), [adhésion Apple Developer](https://developer.apple.com/fr/help/account/membership/program-enrollment), [Google Places / sécurité](https://developers.google.com/maps/api-security-best-practices), [conditions Google Maps Platform EEE](https://cloud.google.com/terms/maps-platform/eea/maps-service-terms).
