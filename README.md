# Marina Bay’s Cafe Liquidation

Petty cash liquidation web app with per-user records.

## Features
- Works without sign-in (saved on the device); optional Google sign-in to sync records
- Starting cash, automatic subtotals and ending cash
- Editable categories and units
- Sort by date, name or category
- PDF export
- Receipt printing on 58/80 mm Bluetooth printers (ESC/POS)

## Stack
HTML, CSS and JavaScript modules (no build step), Firebase Auth, Cloud Firestore, GitHub Pages, jsPDF.

## Run locally
    npx serve .
This uses the live Firebase project, so changes are real data.

## Deploy with GitHub Pages
1. Push to the `main` branch of a public repository.
2. Open Settings > Pages, choose **Deploy from a branch**, then `main` and `/ (root)`.
3. In Firebase Authentication, enable **Google** under Sign-in method, and add `YOUR-USERNAME.github.io` under Settings > Authorized domains.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
