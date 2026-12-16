# Architecture

```mermaid
flowchart LR
  U[Browser] -->|static files| H[GitHub Pages]
  U -->|optional Google sign-in| A[Firebase Auth]
  U <-->|read and write| F[(Cloud Firestore)]
  U -->|generated locally| P[PDF file]
```

## Files
| Path | Purpose |
|---|---|
| index.html | Page markup |
| css/styles.css | Theme (light and dark) |
| js/app.js | Auth, data sync, interface, PDF export |
| js/printer.js | ESC/POS receipt and Bluetooth printing |
| js/firebase-config.js | Firebase project settings |
| assets/logo.png | Logo |
| firestore.rules | Reference copy, not deployed |

## Data model
- `users/{uid}/liquidation/settings`: `start`, `cats`, `units`, `sort`, `desc`
- `users/{uid}/liquidationRows/{id}`: `id`, `date`, `item`, `cat`, `qty`, `unit`, `price`

Subtotals and totals are calculated in the browser and not stored. An empty quantity counts as 1.

## Flow
1. Guests use `localStorage` in their browser.
2. After Google sign-in, the app listens to that user’s settings and rows.
3. On sign-in, it offers to move guest items into the account.
4. Each add, edit or delete writes one document. Renaming a category or unit writes matching rows in batches.

## Security
The rule limits each user to `users/{uid}`. The Firebase web API key identifies the project and is meant to be in client code; access is controlled by Auth and the rules.
