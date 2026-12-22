# Audit des dépendances — 22/12/2026

Vérification npm sur la branche V2 (Expo 58.1.4 / React Native 0.88.2).

| Périmètre | Avant | Après |
|---|---:|---:|
| `npm audit` | 43 (1 critique, 21 élevées, 20 modérées, 1 faible) | 34 (0 critique, 15 élevées, 19 modérées, 0 faible) |
| `npm audit --omit=dev` | 20 (1 critique, 14 élevées, 4 modérées, 1 faible) | 13 (0 critique, 11 élevées, 2 modérées, 0 faible) |

- La dépendance transitive `shell-quote` (React DevTools) est passée de 1.8.3 à 1.12.0. Les vulnérabilités directes signalées pour Babel, brace-expansion, browserslist, ws, js-yaml, picomatch et semver ne sont plus signalées par cet audit.
- TypeScript est aligné sur 6.0.3 ; les types Jest sont déclarés dans tsconfig. Jest est fixé à 30.5.2 : la correction automatique le rétrogradait et provoquait un mélange interne incompatible avec jest-expo. La version retenue conserve les tests fonctionnels.
- Les 34 signalements restants remontent à quatre paquets à risque direct (`glob`, `minimatch`, `parse5`, `plist`) dans l'outillage Expo/Jest. Il s’agit en particulier d’entrées spécialement construites lors de l’analyse de fichiers, de motifs ou de HTML. L'audit npm des dépendances dites « de production » inclut aussi l'outillage de build ; ce n'est pas une analyse du bundle mobile et ne garantit ni absence ni présence d'une exploitation dans l'application finale.
- Ne pas exécuter `npm audit fix --force` : npm propose notamment de rétrograder Expo vers SDK 52, incompatible avec l'Expo Go iOS actuel. Préférer les mises à jour compatibles du SDK et de l'outillage au fur et à mesure. Les mises à jour majeures transverses des quatre paquets résiduels ne sont pas forcées.

## Vérification régulière
```sh
npm audit
npm audit --omit=dev
npx expo install --check
npx tsc --noEmit
npm test -- --runInBand
```

Une absence de vulnérabilité critique ne signifie pas que l'application est prête à être mise en production. Voir le [guide de build de démonstration](build-preview.md) pour les clés API, restrictions et contrôles restants.
