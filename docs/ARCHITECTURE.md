# Architecture

```mermaid
flowchart LR
  U[Browser] -->|static files| H[Firebase Hosting]
  U -->|sign in| A[Firebase Auth]
  U <-->|read and write| F[(Cloud Firestore)]
  U -->|generated locally| P[PDF file]
```

## Files
| Path | Purpose |
|---|---|
| public/index.html | Page markup |
| public/css/styles.css | Theme (light and dark) |
| public/js/app.js | Auth, data sync, interface, PDF export |
| public/js/firebase-config.js | Firebase project settings |
| public/js/sample-data.js | Default categories and Nov 26–28 rows |
| public/assets/logo.png | Logo |
| firebase.json, .firebaserc | Hosting setup |
| firestore.rules | Reference copy, not deployed |

## Data model
- `users/{uid}/liquidation/settings`: `start`, `cats`, `units`, `sort`, `desc`
- `users/{uid}/liquidationRows/{id}`: `id`, `date`, `item`, `cat`, `qty`, `unit`, `price`

Subtotals and totals are calculated in the browser and not stored. An empty quantity counts as 1.

## Flow
1. Auth state changes to signed in.
2. The app listens to the settings document and the rows collection.
3. The interface appears once both have loaded from the server.
4. Each add, edit or delete writes one document. Renaming a category or unit writes matching rows in batches.

## Security
The rule limits each user to `users/{uid}`. The Firebase web API key identifies the project and is meant to be in client code; access is controlled by Auth and the rules.
