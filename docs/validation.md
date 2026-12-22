# Validation des recommandations SkyScent

## Évaluation hors ligne (22/12/2026)
Échantillon : les 500 références réelles du catalogue Supabase, profils synthétiques, aucune donnée personnelle. L'évaluation exécute la logique de classement déterministe sur des scénarios simulés, sans requête météo ni test sur des personnes.

| Scénario | Candidats admissibles | Observations |
|---|---:|---|
| 31 °C, 35 °C ressentis, humidité 80 %, sport | 179 | Top 15 dans leur plage idéale, zéro parfum intense |
| 33 °C, sec, travail | 129 | Top 15 : zéro parfum intense |
| 18 °C, nuageux | 469 | 245 scores météo parfaits : classement peu discriminant |
| −8 °C, neige | 8 | 4 dans leur plage idéale |
| 40 °C | 9 | 2 dans leur plage idéale |

À 18 °C, sur sept jours simulés, 105 suggestions distinctes sans répétition. À 4 °C et sous la pluie, une préférence pour l'intensité forte peut dominer le choix Sport/Travail : calibrer avec les testeurs avant de changer les poids. Une similarité binaire des notes favorise de nombreux candidats à égalité : tester une pondération par recouvrement plutôt qu'une simple présence. Les scores météo et catégories sont des estimations éditoriales, pas des probabilités mesurées.

La météo `Drizzle` ou `Thunderstorm` ne correspondait à aucune entrée `rain` : correction par familles météo (`Fog`/`Mist` également). Les scénarios extrêmes, la lisibilité des raisons et la priorité à l'intensité discrète en chaleur humide sont couverts par des tests de régression.

## Protocole humain (à réaliser)
Objectif : 5 à 8 volontaires, 5 jours, 2 sessions/personne et un scénario contrôlé (pluie et travail, chaleur humide et sport, temps doux et quotidien, soirée fraîche). Ne pas collecter nom, e-mail ni GPS exact. Participation volontaire ; aucune télémétrie ajoutée.

Pour chaque session, noter : identifiant anonyme, préférences générales, température, humidité, condition, occasion, trois parfums suggérés, lesquels sont connus/possédés, lequel serait porté (ou « aucun »), pertinence (1–5), compréhension des raisons (1–5) et commentaire libre.

Mesures proposées : taux de sessions avec au moins une recommandation acceptable parmi les trois, taux de « aucun », taux de parfums inconnus, note moyenne des explications. Indiquer le dénominateur de chaque métrique. Cibles indicatives : ≥70 % de top 3 acceptables, moyenne ≥4/5 pour les explications, zéro suggestion à plus de 5 °C de la plage de référence.

Pour calibrer le moteur, présenter en aveugle deux classements pour le même contexte (actuel contre recouvrement des notes et poids de l'occasion améliorés), en alternant l'ordre. Ne changer les poids qu'après comparaison des résultats.

Le fichier [validation-results.csv](validation-results.csv) fournit une trame vide importable dans Excel (séparateur point-virgule). Ne pas mettre de données personnelles dans le dépôt.
