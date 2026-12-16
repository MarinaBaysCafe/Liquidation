# Marina Bay’s Cafe Liquidation

Petty cash liquidation web app with per-user records.

## Features
- Email/password sign-in, account creation and password reset
- Starting cash, automatic subtotals and ending cash
- Editable categories and units
- Sort by date, name or category
- PDF export

## Stack
HTML, CSS and JavaScript modules (no build step), Firebase Auth, Cloud Firestore, Firebase Hosting, jsPDF.

## Run locally
    npx serve public
This uses the live Firebase project, so changes are real data.

## Deploy
Turn on Email/Password under Authentication > Sign-in method, then:

    npm install -g firebase-tools
    firebase login
    firebase hosting:sites:create mbc-liquidation
    firebase deploy --only hosting

Create the site only once. If the name is taken, choose another and update `firebase.json`.

**Shared project:** always keep `--only hosting`, so other apps’ settings are left alone.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
