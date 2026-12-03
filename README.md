# Tabunganku

Tabunganku is an Indonesian-language personal finance dashboard for tracking income and expenses, managing budgets and savings goals, and reviewing cash-flow reports. It currently stores user data in the browser's `localStorage` and ships with sample data.

## Run locally

**Prerequisite:** Node.js

```bash
npm install
npm run dev
```

Open the Vite URL (port 3000). Useful checks:

```bash
npm run lint
npm run build
```

## Local data portability

The **Data & Pro** control lets you export your browser data as a versioned JSON backup and import it on another device. This is a manual transfer, not automatic cloud synchronization. Keep backup files private: they contain personal finance information. Import replaces the current browser's saved data after confirmation.

## Freemium / payments status

The app presents a Free plan and a proposed Pro price of Rp19,900/month. The checkout link can be supplied as `VITE_PREMIUM_CHECKOUT_URL`, but this is only an outbound payment link: there is no account service, payment verification, subscription entitlement, or automatic cloud sync in this frontend. Do not charge users until a payment provider and server-side webhook/entitlement verification are implemented. The Pro features shown (automatic multi-device sync, advanced insights, and family budgets) are roadmap items, not currently available functionality.

For local development, create `.env.local` if needed:

```dotenv
VITE_PREMIUM_CHECKOUT_URL=https://your-payment-provider.example/checkout
```

Never put secret API keys in `VITE_*` variables; Vite exposes them to browser code.
