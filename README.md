# 🌸 SkyScent

> Recommendations de parfums basées sur la météo en temps réel.

---

## 📱 Aperçu

SkyScent analyse les conditions climatiques de ta ville pour te suggérer les parfums les plus adaptés à ta journée. Fini les parfums trop lourds en pleine canicule ou trop légers par temps de pluie.

---

## ✨ Fonctionnalités

- **🌤️ Recommandations météo** — Suggestions personnalisées selon la température, l'humidité et la condition du jour
- **🌸 Catalogue** — 607 parfums et 87 marques avec notes olfactives, intensité, saisons idéales et températures recommandées
- **❤️ Favoris** — Sauvegarde tes parfums préférés
- **💎 Collection** — Gère les parfums que tu possèdes déjà
- **📖 Historique** — Retrouve tous les parfums que tu as portés avec la météo du jour
- **📊 Statistiques** — Analyse tes habitudes (parfum le plus porté, marque favorite, saison la plus active…)
- **🗺️ Carte** — Trouve les parfumeries à proximité de ta position
- **⭐ Avis** — Note et commente les parfums, consulte les avis de la communauté
- **🌙 Dark / Light mode** — Thème sombre ou clair, avec suivi automatique du système

---

## 🧭 Moteur de recommandation V2

Le score météo (0–100) estime la compatibilité d’un parfum à partir de sa plage de température, des conditions météo, de la saison thermique et d’une règle d’intensité pour la chaleur humide. C’est une heuristique, pas une mesure scientifique de la tenue du parfum.

Le classement personnalisé prend ensuite en compte l’intensité et la saison préférées, la collection, les favoris (et leurs notes), l’occasion sélectionnée et les parfums portés ou suggérés récemment. Un parfum trop éloigné de sa plage de température n’est pas proposé, même s’il est dans les favoris.

- **Quotidien, travail, sport, soirée** : l’occasion adapte le classement.
- Le score et les raisons sont visibles sur les cartes ; le détail du parfum affiche le même calcul météo.
- Les recommandations sont recalculées dès que la météo ou les préférences changent. La variété entre les journées repose sur un historique local séparé par compte.
- Aucune migration Supabase n’est nécessaire.

Le calcul pur est isolé dans `src/utils/recommendationScoring.ts`, les accès à l’historique dans `src/utils/recommendations.ts`.

Validation locale : `npm test -- --runInBand` et `npx tsc --noEmit`.

---

## 🔎 Catalogue et confort d’utilisation

- **Parfum introuvable ?** Dans le catalogue, les utilisateurs connectés peuvent demander l'ajout d'une référence (nom et marque, précision facultative). La demande privée est enregistrée pour revue ; elle n'ajoute pas automatiquement un parfum au catalogue.
- **Cache partagé** : l'accueil, le catalogue et le profil réutilisent les mêmes données publiques pendant cinq minutes. Les appels simultanés sont mutualisés, un rafraîchissement manuel reste possible et une erreur réseau ne détruit pas les données déjà chargées.
- **Météo par ville** : la localisation GPS n'est plus obligatoire pour obtenir des recommandations ; une ville peut être choisie manuellement.
- **Session persistante** : Supabase restaure et renouvelle les jetons sur mobile à l'aide d'AsyncStorage, sans enregistrer le mot de passe. AsyncStorage est le stockage applicatif natif, pas un coffre chiffré ; prévoir une stratégie de stockage sécurisé avant une diffusion publique.

## 🎨 Interface V2 harmonisée

L'accueil, le catalogue, les fiches et les écrans personnels partagent l'identité noir/or (crème/or en mode clair). Un en-tête éditorial commun, les icônes Ionicons, cartes arrondies, zones sûres et images centrées structurent aussi le profil, l'historique, les favoris, les statistiques et les paramètres. Les cinq étapes d'onboarding sont conservées ; la sélection initiale de collection est recherchable et virtualisée.

## 🛠️ Stack technique

| Technologie | Usage |
|---|---|
| React Native | Framework mobile |
| Expo Router | Navigation (Stack + Tabs) |
| TypeScript | Typage statique |
| Supabase | Base de données, Auth, Storage |
| OpenWeatherMap API | Données météo en temps réel |
| Google Places API | Parfumeries à proximité |
| AsyncStorage | Persistance locale (thème et session Auth mobile) |
| expo-linear-gradient | Dégradés visuels |
| react-native-maps | Carte interactive |

---

## 🗂️ Structure du projet

```
skyscent/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx        # Accueil & recommandations
│   │   ├── catalog.tsx      # Catalogue complet
│   │   ├── map.tsx          # Carte des parfumeries
│   │   └── profile.tsx      # Profil utilisateur
│   ├── auth.tsx             # Authentification
│   ├── perfume/[id].tsx     # Détail d'un parfum
│   ├── history.tsx          # Historique de port
│   ├── favorites.tsx        # Favoris
│   ├── stats.tsx            # Statistiques
│   └── settings.tsx         # Paramètres
├── src/
│   ├── components/          # Composants réutilisables
│   ├── context/             # Contextes React (Auth, Favorites, History…)
│   ├── hooks/               # Hooks personnalisés (useWeather, usePerfumes…)
│   ├── services/            # Appels API (Supabase, météo, places)
│   ├── types/               # Types TypeScript
│   └── theme.ts             # Système de thème (dark/light)
```

---

## 📲 Compatibilité Expo

SkyScent utilise Expo SDK 58 (React Native 0.88 / React 19.3) pour fonctionner avec Expo Go SDK 58 sur iPhone.

Après un changement de SDK, installer les dépendances verrouillées avec `npm ci`, puis redémarrer Metro avec `npx expo start -c`. Une nouvelle version native doit être construite avant toute publication EAS.

---

## 🚀 Installation

### Prérequis

- Node.js 22.13+ (ou 24 LTS recommandé)
- Expo CLI
- Compte Supabase
- Clé API OpenWeatherMap
- Clé API Google Places

### Étapes

```bash
# Cloner le repo
git clone https://github.com/loun0009/Skyscent.git
cd Skyscent

# Installer les dépendances
npm install

# Configurer les variables d'environnement
cp .env.example .env
```

Remplir le fichier `.env` :

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
EXPO_PUBLIC_WEATHER_API_KEY=your_openweathermap_key
EXPO_PUBLIC_WEATHER_BASE_URL=https://api.openweathermap.org/data/2.5
EXPO_PUBLIC_GOOGLE_PLACES_API_KEY=your_google_places_key
```

```bash
# Lancer l'application
npx expo start
```

---

## 🗃️ Base de données (Supabase)

| Table | Description |
|---|---|
| `perfumes` | Catalogue des parfums (607 entrées, 87 marques) |
| `profiles` | Profil utilisateur et préférences |
| `favorites` | Parfums favoris par utilisateur |
| `perfume_history` | Historique de port avec météo |
| `collection` | Collection personnelle |
| `reviews` | Avis et notes communautaires |
| `perfume_requests` | Demandes privées d’ajout au catalogue, modérées manuellement |

---

## 🛡️ Intégrité et sécurité de la base

La migration `supabase/migrations/20261223133926_skyscent_perfume_requests.sql` crée la file de demandes. Dans Supabase, consulter les lignes `pending` de `perfume_requests`, vérifier la référence et ses sources, ajouter au catalogue uniquement après validation puis passer le statut à `accepted` (ou `declined` si la demande n’est pas exploitable). Les clients ne peuvent voir que leurs demandes et ne peuvent pas modifier leur statut.

La migration `supabase/migrations/20261222142507_skyscent_integrity_security_indexes.sql` a été appliquée au projet Supabase existant. Elle renforce les contraintes, ajoute les index nécessaires, limite les droits des clients et optimise les politiques RLS sans supprimer les données.

Cette migration est incrémentale : elle suppose que les six tables du schéma initial existent déjà. Ne pas la rejouer manuellement sur un projet où elle est enregistrée dans l'historique.

Le type `Perfume` utilise le nom PostgreSQL `weather_conditions` (snake_case) : les lignes renvoyées par Supabase peuvent ainsi être exploitées directement par le moteur de recommandation.

---

## 🔐 Variables d'environnement

Copie `.env.example` en `.env` et renseigne tes clés. Ne commite jamais le fichier `.env`.

---

## 🧪 Mode démo local (développement uniquement)

Pour tester l'interface avec un compte fictif déjà renseigné, sans lire ou écrire dans Supabase, activer explicitement ce mode dans un terminal du projet :

```powershell
$env:EXPO_PUBLIC_SKYSCENT_DEMO = "1"
npx expo start -c
```

Compte Alex Démo, **18 références issues de l'échantillon public**, favoris, collection, historique daté relativement à aujourd'hui, avis, météo simulée (Paris, Marseille, Londres, Dubaï), rappel quotidien simulé et statistiques calculées par le moteur habituel. Le catalogue et les données de compte restent en mémoire et sont réinitialisés lors d'un rechargement complet. Les modifications de favoris, collection, historique, avis, profil, demandes de parfums et rappels ne touchent jamais les données réelles. Les visuels du catalogue peuvent être téléchargés depuis leurs URLs habituelles ; en l'absence de réseau, l'image de secours s'affiche. La carte et les notifications natives sont neutralisées pour ne pas solliciter la position ni créer de rappels réels.

Pour revenir au mode normal, arrêter Expo avec Ctrl+C puis :

```powershell
Remove-Item Env:EXPO_PUBLIC_SKYSCENT_DEMO
npx expo start -c
```

Le garde `__DEV__` empêche l'activation dans un export de production, même si la variable est définie. Le mode normal requiert les clés de l'environnement et l'authentification réelle ; aucune modification de schéma ni nouvelle dépendance.
