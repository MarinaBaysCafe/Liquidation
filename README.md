# Marina Bay’s Cafe Liquidation

Petty cash liquidation web app with per-user records.

## Features
- Email/password sign-in, account creation and password reset
- Starting cash, automatic subtotals and ending cash
- Editable categories and units
- Sort by date, name or category
- PDF export

## Stack
HTML, CSS and JavaScript modules (no build step), Firebase Auth, Cloud Firestore, GitHub Pages, jsPDF.

## Run locally
    npx serve .
This uses the live Firebase project, so changes are real data.

## Deploy with GitHub Pages
1. Push to the `main` branch of a public repository.
2. Open Settings > Pages, choose **Deploy from a branch**, then `main` and `/ (root)`.
3. In Firebase, turn on Email/Password under Authentication > Sign-in method.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
