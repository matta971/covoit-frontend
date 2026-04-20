# Checklist RGAA

Cette checklist est une base de travail rapide pour l'application. Elle ne remplace pas la méthodologie officielle RGAA ni un audit manuel.

Références officielles :
- RGAA 4.1.2, critères et tests : https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/
- Méthodologie de test : https://accessibilite.numerique.gouv.fr/ressources/methodologie-de-test/

## Parcours à contrôler en priorité
- Connexion
- Recherche de trajets
- Réservations
- Publication d'un trajet
- Profil et déconnexion

## Contrôles automatiques
- Lancer `npm run test:a11y` pour un scan `axe` des écrans critiques.
- Lancer `npm run test:e2e` pour vérifier les parcours clavier et les régressions fonctionnelles.

## Contrôles manuels RGAA
- Vérifier que chaque page a un titre visible et une hiérarchie de titres cohérente.
- Vérifier que tous les champs de formulaire ont un nom accessible pertinent.
- Vérifier que tous les boutons, onglets et cartes cliquables ont un nom accessible compréhensible.
- Vérifier que tous les parcours principaux sont utilisables au clavier seul.
- Vérifier que le focus est visible à chaque étape.
- Vérifier qu'aucun piège clavier n'est présent.
- Vérifier que les messages d'erreur sont restitués de façon compréhensible.
- Vérifier que les contrastes de texte et de composants interactifs sont suffisants.
- Vérifier que le contenu reste lisible à 200 % de zoom.
- Vérifier que les informations ne disparaissent pas en affichage mobile ou en reflow.
- Vérifier que les onglets et changements d'état sont annoncés correctement par un lecteur d'écran.
- Vérifier que les liens et actions gardent un intitulé compréhensible hors contexte.

## Outils recommandés
- Chrome ou Edge DevTools : inspecteur d'accessibilité
- NVDA sur Windows
- VoiceOver sur macOS ou iOS
- Axe DevTools ou `axe-core` pour les contrôles automatiques

## Limites actuelles
- Les tests automatiques ne couvrent pas toute la conformité RGAA.
- Les critères liés à la compréhension, à la pertinence des alternatives et à certaines restitutions lecteurs d'écran doivent être validés manuellement.
