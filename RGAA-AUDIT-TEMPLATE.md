# Audit RGAA - Modèle de Suivi

Projet : `covoit-frontend`  
Date : `____ / ____ / ______`  
Auditeur : `__________________`

Références officielles :
- Critères et tests RGAA 4.1.2 : https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/
- Méthodologie de test : https://accessibilite.numerique.gouv.fr/ressources/methodologie-de-test/

Légende des statuts :
- `Conforme`
- `Non conforme`
- `À vérifier`
- `Bloqué environnement`

Colonnes recommandées pour chaque vérification :
- Vérification
- Attendu
- Observé
- Statut
- Preuve
- Correction proposée
- Re-test

---

## 1. Écran Login
Fichier : [app/auth/login.tsx](C:\Users\BethlehemMENGISTU\Documents\covoit-frontend\app\auth\login.tsx:1)

| Vérification | Attendu | Observé | Statut | Preuve | Correction proposée | Re-test |
|---|---|---|---|---|---|---|
| Titre principal | Le titre `Connexion` est identifiable comme titre principal |  |  |  |  |  |
| Champ e-mail | Le champ est annoncé comme `Adresse e-mail` |  |  |  |  |  |
| Champ mot de passe | Le champ est annoncé comme `Mot de passe` |  |  |  |  |  |
| Bouton de connexion | Le bouton est annoncé comme `Se connecter` |  |  |  |  |  |
| Ordre de tabulation | E-mail > Mot de passe > Se connecter > S'inscrire |  |  |  |  |  |
| Focus visible | Chaque étape du focus est visuellement évidente |  |  |  |  |  |
| Message d'erreur | L'erreur de connexion est visible et compréhensible |  |  |  |  |  |
| Axe / violations auto | Pas de violation `serious` ou `critical` |  |  |  |  |  |

Notes :
- Tester un login invalide.
- Tester clavier seul.
- Tester NVDA ou VoiceOver.

---

## 2. Écran Register
Fichier : [app/auth/register.tsx](C:\Users\BethlehemMENGISTU\Documents\covoit-frontend\app\auth\register.tsx:1)

| Vérification | Attendu | Observé | Statut | Preuve | Correction proposée | Re-test |
|---|---|---|---|---|---|---|
| Titre principal | Le titre `Inscription` est identifiable comme titre principal |  |  |  |  |  |
| Champ nom | Le champ a un nom accessible clair |  |  |  |  |  |
| Champ e-mail | Le champ a un nom accessible clair |  |  |  |  |  |
| Champ mot de passe | Le champ a un nom accessible clair |  |  |  |  |  |
| Champ téléphone | Le composant téléphone est utilisable et compréhensible au clavier et lecteur d'écran |  |  |  |  |  |
| Validation | Les erreurs de saisie sont compréhensibles |  |  |  |  |  |
| Ordre de tabulation | L'ordre suit le visuel et la logique du formulaire |  |  |  |  |  |
| Focus visible | Chaque champ et action a un focus visible |  |  |  |  |  |
| Axe / violations auto | Pas de violation `serious` ou `critical` |  |  |  |  |  |

Notes :
- Le composant téléphone est une zone à risque.
- Vérifier la restitution du sélecteur pays.

---

## 3. Écran Recherche
Fichier : [app/(app)/search.tsx](C:\Users\BethlehemMENGISTU\Documents\covoit-frontend\app\(app)\search.tsx:1)

| Vérification | Attendu | Observé | Statut | Preuve | Correction proposée | Re-test |
|---|---|---|---|---|---|---|
| Titre principal | `Trouver un trajet` est identifié comme titre |  |  |  |  |  |
| Champ départ | Le champ est annoncé comme `Départ` |  |  |  |  |  |
| Champ destination | Le champ est annoncé comme `Destination` |  |  |  |  |  |
| Champ date | Le champ est annoncé comme `Date` |  |  |  |  |  |
| Bouton rechercher | Le bouton est annoncé comme `Rechercher` |  |  |  |  |  |
| Placeholder d'aide | Le texte d'aide est compréhensible sans remplacer le vrai label |  |  |  |  |  |
| Résultat vide | `Aucun trajet trouvé` est visible et compréhensible |  |  |  |  |  |
| Navigation clavier | Tous les champs et le bouton sont atteignables au clavier |  |  |  |  |  |
| Axe / violations auto | Pas de violation `serious` ou `critical` |  |  |  |  |  |

Notes :
- Vérifier aussi l'écran après lancement d'une recherche.

---

## 4. Détail d'un trajet passager
Fichier : [app/(app)/rides/[rideId].tsx](C:\Users\BethlehemMENGISTU\Documents\covoit-frontend\app\(app)\rides\[rideId].tsx:1)

| Vérification | Attendu | Observé | Statut | Preuve | Correction proposée | Re-test |
|---|---|---|---|---|---|---|
| Titre / contexte | L'utilisateur comprend immédiatement quel trajet est affiché |  |  |  |  |  |
| Bouton réserver | Le bouton a un nom accessible explicite |  |  |  |  |  |
| Statut réservation | Le statut est visible et compréhensible après action |  |  |  |  |  |
| Bouton retour | Le retour est atteignable et compréhensible au clavier |  |  |  |  |  |
| Lecture des infos trajet | Départ, destination, date, places sont lisibles et compréhensibles |  |  |  |  |  |
| Axe / violations auto | Pas de violation `serious` ou `critical` |  |  |  |  |  |

Notes :
- Vérifier la restitution du changement d'état après réservation.

---

## 5. Réservations
Fichier : [app/(app)/me/bookings.tsx](C:\Users\BethlehemMENGISTU\Documents\covoit-frontend\app\(app)\me\bookings.tsx:1)

| Vérification | Attendu | Observé | Statut | Preuve | Correction proposée | Re-test |
|---|---|---|---|---|---|---|
| Titre / contexte | L'écran est identifiable |  |  |  |  |  |
| Liste des réservations | Chaque réservation est compréhensible hors contexte |  |  |  |  |  |
| Statut | En attente / Acceptée / etc. sont lisibles et compréhensibles |  |  |  |  |  |
| Actions éventuelles | Les boutons d'action sont explicites |  |  |  |  |  |
| Navigation clavier | La liste est exploitable au clavier |  |  |  |  |  |
| Axe / violations auto | Pas de violation `serious` ou `critical` |  |  |  |  |  |

---

## 6. Mes trajets Driver
Fichier : [app/(app)/driver/rides/index.tsx](C:\Users\BethlehemMENGISTU\Documents\covoit-frontend\app\(app)\driver\rides\index.tsx:1)

| Vérification | Attendu | Observé | Statut | Preuve | Correction proposée | Re-test |
|---|---|---|---|---|---|---|
| Titre principal | `Mes trajets` est identifié comme titre |  |  |  |  |  |
| Bouton publier | Le bouton est annoncé comme `Publier un trajet` |  |  |  |  |  |
| Cartes de trajet | Chaque carte a un nom accessible utile |  |  |  |  |  |
| Navigation clavier | Cartes et bouton publier sont atteignables au clavier |  |  |  |  |  |
| Focus visible | Focus visible sur le bouton et les cartes |  |  |  |  |  |
| Axe / violations auto | Pas de violation `serious` ou `critical` |  |  |  |  |  |

---

## 7. Publication d'un trajet
Fichier : [app/(app)/driver/rides/new.tsx](C:\Users\BethlehemMENGISTU\Documents\covoit-frontend\app\(app)\driver\rides\new.tsx:1)

| Vérification | Attendu | Observé | Statut | Preuve | Correction proposée | Re-test |
|---|---|---|---|---|---|---|
| Titre / contexte | L'utilisateur comprend qu'il est sur le formulaire de publication |  |  |  |  |  |
| Champs du formulaire | Tous les champs ont un nom accessible clair |  |  |  |  |  |
| Date / heure | Les champs date et heure sont compréhensibles et utilisables |  |  |  |  |  |
| Erreurs de formulaire | Les erreurs sont visibles et compréhensibles |  |  |  |  |  |
| Bouton publier | L'action est explicite |  |  |  |  |  |
| Ordre de tabulation | Logique et sans rupture |  |  |  |  |  |
| Axe / violations auto | Pas de violation `serious` ou `critical` |  |  |  |  |  |

---

## 8. Détail trajet Driver
Fichier : [app/(app)/driver/rides/[rideId].tsx](C:\Users\BethlehemMENGISTU\Documents\covoit-frontend\app\(app)\driver\rides\[rideId].tsx:1)

| Vérification | Attendu | Observé | Statut | Preuve | Correction proposée | Re-test |
|---|---|---|---|---|---|---|
| Contexte du trajet | Le trajet affiché est identifiable |  |  |  |  |  |
| Section demandes | La section est identifiable et compréhensible |  |  |  |  |  |
| Boutons accepter / refuser | Les actions sont explicites et accessibles |  |  |  |  |  |
| Changements d'état | Après action, le nouvel état est perceptible |  |  |  |  |  |
| Navigation clavier | Toutes les actions sont atteignables au clavier |  |  |  |  |  |
| Axe / violations auto | Pas de violation `serious` ou `critical` |  |  |  |  |  |

---

## 9. Demandes Driver
Fichier : [app/(app)/driver/requests.tsx](C:\Users\BethlehemMENGISTU\Documents\covoit-frontend\app\(app)\driver\requests.tsx:1)

| Vérification | Attendu | Observé | Statut | Preuve | Correction proposée | Re-test |
|---|---|---|---|---|---|---|
| Titre / contexte | L'écran est identifiable |  |  |  |  |  |
| Liste des demandes | Chaque demande est compréhensible |  |  |  |  |  |
| Boutons d'action | Les actions sont explicites |  |  |  |  |  |
| Statuts | Les statuts sont lisibles et compréhensibles |  |  |  |  |  |
| Axe / violations auto | Pas de violation `serious` ou `critical` |  |  |  |  |  |

---

## 10. Profil
Fichier : [app/(app)/me/index.tsx](C:\Users\BethlehemMENGISTU\Documents\covoit-frontend\app\(app)\me\index.tsx:1)

| Vérification | Attendu | Observé | Statut | Preuve | Correction proposée | Re-test |
|---|---|---|---|---|---|---|
| Titre principal | `Mon profil` est identifiable comme titre |  |  |  |  |  |
| Lecture des informations | Nom, e-mail, téléphone, rôles sont compréhensibles |  |  |  |  |  |
| Bouton déconnexion | Le bouton est explicite et accessible |  |  |  |  |  |
| Navigation clavier | Lecture et action possibles au clavier |  |  |  |  |  |
| Axe / violations auto | Pas de violation `serious` ou `critical` |  |  |  |  |  |

---

## 11. Navigation globale - Bottom tab bar
Fichier : [src/components/BottomTabBar.tsx](C:\Users\BethlehemMENGISTU\Documents\covoit-frontend\src\components\BottomTabBar.tsx:1)

| Vérification | Attendu | Observé | Statut | Preuve | Correction proposée | Re-test |
|---|---|---|---|---|---|---|
| Rôle des onglets | Chaque entrée est annoncée comme onglet |  |  |  |  |  |
| Onglet actif | L'onglet actif est annoncé comme sélectionné |  |  |  |  |  |
| Noms accessibles | Chaque onglet a un nom clair |  |  |  |  |  |
| Navigation clavier | Tous les onglets sont atteignables et activables |  |  |  |  |  |
| Focus visible | Focus visible sur chaque onglet |  |  |  |  |  |

---

## 12. Composants partagés

### 12.1 Input
Fichier : [src/components/ui/Input.tsx](C:\Users\BethlehemMENGISTU\Documents\covoit-frontend\src\components\ui\Input.tsx:1)

| Vérification | Attendu | Observé | Statut | Preuve | Correction proposée | Re-test |
|---|---|---|---|---|---|---|
| Nom accessible | Le label est bien réutilisé comme nom accessible |  |  |  |  |  |
| Erreur | L'erreur est visible et associable au champ |  |  |  |  |  |
| Placeholder | Le placeholder n'est pas le seul porteur d'information |  |  |  |  |  |

### 12.2 Button
Fichier : [src/components/ui/Button.tsx](C:\Users\BethlehemMENGISTU\Documents\covoit-frontend\src\components\ui\Button.tsx:1)

| Vérification | Attendu | Observé | Statut | Preuve | Correction proposée | Re-test |
|---|---|---|---|---|---|---|
| Rôle bouton | Le composant est annoncé comme bouton |  |  |  |  |  |
| Nom accessible | Le titre du bouton devient le nom accessible |  |  |  |  |  |
| État désactivé / chargement | Les états sont cohérents et annoncés |  |  |  |  |  |

### 12.3 RideCard
Fichier : [src/components/RideCard.tsx](C:\Users\BethlehemMENGISTU\Documents\covoit-frontend\src\components\RideCard.tsx:1)

| Vérification | Attendu | Observé | Statut | Preuve | Correction proposée | Re-test |
|---|---|---|---|---|---|---|
| Nom accessible | La carte annonce au moins départ et destination |  |  |  |  |  |
| Action clavier | La carte est utilisable au clavier |  |  |  |  |  |
| Compréhension | Le trajet est compréhensible hors contexte visuel |  |  |  |  |  |

---

## 13. Vérifications transverses

| Vérification | Attendu | Observé | Statut | Preuve | Correction proposée | Re-test |
|---|---|---|---|---|---|---|
| Contraste texte principal | Suffisant sur tous les écrans |  |  |  |  |  |
| Contraste texte secondaire | Suffisant sur tous les écrans |  |  |  |  |  |
| Contraste badges / états | Suffisant sur tous les écrans |  |  |  |  |  |
| Zoom 200 % | Pas de perte d'information ni de fonctionnalité |  |  |  |  |  |
| Reflow mobile | Pas de chevauchement critique |  |  |  |  |  |
| NVDA | Parcours critiques compréhensibles |  |  |  |  |  |
| VoiceOver | Parcours critiques compréhensibles |  |  |  |  |  |

---

## 14. Synthèse

### Non-conformités majeures
- 
- 
- 

### Non-conformités mineures
- 
- 
- 

### Blocages environnement
- 
- 

### Priorités de correction
1. 
2. 
3. 

