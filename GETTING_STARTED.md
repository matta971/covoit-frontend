# Covoit Frontend — Guide de démarrage (QA)

## Prérequis

| Outil | Version | Lien |
|-------|---------|------|
| **Node.js** | 20 LTS ou supérieur | https://nodejs.org |

> Le backend doit être lancé en parallèle (voir `covoit-backend/GETTING_STARTED.md`).

---

## Installation

```bash
cd covoit-frontend
npm install
```

---

## Option A — Navigateur web (recommandé)

La plus simple, aucune configuration supplémentaire.

```bash
npm run web
```

L'application s'ouvre automatiquement sur **http://localhost:8081**.

> Si le port 8081 est déjà occupé, Expo proposera un port alternatif (ex. 8084).

---

## Option B — Téléphone via Expo Go

### 1. Installer l'app Expo Go

- Android : [Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)
- iOS : [App Store](https://apps.apple.com/app/expo-go/id982107779)

### 2. Lancer Expo

```bash
npm start
```

Scanner le QR code affiché dans le terminal avec l'app Expo Go.

> L'URL du backend est détectée automatiquement — aucune configuration manuelle nécessaire.

---

## Comptes de test

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Conducteur | `test@test.com` | `Password1234xxx` |
| Passager | `passager@test.com` | `Password1234xxx` |

Ces comptes sont créés via la collection Bruno (voir `covoit-backend/GETTING_STARTED.md`).
Ils peuvent aussi être créés directement depuis l'écran d'inscription de l'app.
