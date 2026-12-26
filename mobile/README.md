# TechZone mobile app

The customer app for the TechZone electronics store, for iPhone and Android. Built with Expo SDK 58, React Native 0.88 and TypeScript.
It uses all 54 endpoints in the store's `docs/MOBILE_API.md`.

## Run it on a phone

1. Install Node 22 and the Expo Go app that matches SDK 58.
2. `npm install`
3. `npx expo start`, then scan the code with the phone.

## Connect the real store

1. Check the address: `npm run check:api -- https://your-store.example.com`. It only reads public pages and changes nothing.
2. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL` to that address. `/api/v1` is added if you leave it out.
3. Restart with `npx expo start -c`.

For a store build, set the same variable in your EAS build environment. It is part of the app, so never put a secret in it.
Without it the app runs on a sample store inside the app: 222 products from the store's own catalogue, no accounts or customer data, and nothing is sent.

## How the code is organised

Screens are built from shared components, and each part of the shop has its own folder.

| Folder | What it holds |
|---|---|
| `src/components/common` | Components with no shop knowledge: `Button`, `TextField`, `Card`, `Callout`, `BottomSheet`, `AsyncView`, `ScreenLayout` and so on |
| `src/components/product` | Product components used by several features: `ProductTile`, `ProductShelf`, `ProductPrice`, drawings for products without a photo |
| `src/features/*` | One folder per area (`home`, `catalogue`, `product`, `auth`, `account`, `saved`, `services`, `enquiry`, `content`), each with its screens and its own `components` |
| `src/navigation` | The tab bar, the screen stack and the typed routes |
| `src/api` | Request client, typed endpoints and response types |
| `src/hooks` | Loading, paging and form handling |
| `src/state` | Sign-in, saved products, compare, recently viewed |
| `src/theme`, `src/utils` | Colours, type sizes and radii; formatting and form rules |
| `src/sample` | The sample store. Its products are sorted into 14 main categories and 36 sub-categories |
| `src/preview`, `preview` | The browser preview (`npm run preview`) |

Rules that keep it tidy:

- Import with `@/`, for example `import { Button } from '@/components/common'`.
- A component used by one feature stays in that feature. Move it to `src/components` when a second feature needs it.
- Shared code never imports from `src/features`. `npm run lint` checks this.
- Take colours from `useTheme()`, so light and dark mode both work.

## Checks

`npm run check` runs the type check, lint and tests. `npm run format` formats the code.

The sign-in token is kept in the phone's keychain. Icons are Tabler (MIT). After using a new icon name, run
`npm i --no-save @tabler/icons && node scripts/icons.mjs`.

## Before release

- Try it on real phones and against the running store. So far it has been tested in a browser, on sample data and against a local copy of the store's backend.
- Set the app identifiers in `app.json`, then build with `npx eas-cli@latest build`.
