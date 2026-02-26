# HouseOfEdTech — Mini LMS Mobile App

A production-quality Learning Management System mobile app built with Expo (React Native). Demonstrates senior-level engineering: file-based navigation, secure token storage, WebView course viewer, offline bookmarks, local notifications, and full TypeScript coverage.

---

## Screenshots

| Login | Home | Search | Bookmarks | Profile |
|-------|------|--------|-----------|---------|
| ![Login](assets/screenshots/Screenshot_1772082723.png) | ![Home](assets/screenshots/Screenshot_1772083853.png) | ![Search](assets/screenshots/Screenshot_1772084241.png) | ![Bookmarks](assets/screenshots/Screenshot_1772083982.png) | ![Profile](assets/screenshots/Screenshot_1772083263.png) |

---

## Setup Instructions

### Prerequisites

- Node.js 18+
- For iOS: Xcode 15+ (macOS only)
- For Android: Android Studio with an emulator, or a physical device with Expo Go

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file at the project root:

```
EXPO_PUBLIC_API_BASE_URL=https://api.freeapi.app
```

See [Environment Variables](#environment-variables) for details.

### 3. Start the development server

```bash
# Interactive launcher (scan QR with Expo Go)
npx expo start

# Or target a specific platform directly
npx expo start --android
npx expo start --ios
```

> **Note:** For full notification support on Android, use a [development build](https://docs.expo.dev/develop/development-builds/introduction/) instead of Expo Go. See [Known Issues / Limitations](#known-issues--limitations).

---

## Environment Variables

All client-side variables must be prefixed with `EXPO_PUBLIC_` so Expo embeds them at build time.

| Variable | Required | Default | Description |
|---|---|---|---|
| `EXPO_PUBLIC_API_BASE_URL` | No | `https://api.freeapi.app` | Base URL for all API requests |

Place these in a `.env` file at the project root. The file is git-ignored — never commit it.

---

## Key Architectural Decisions

### Navigation — Expo Router (file-based)
Routes live directly under `app/`. Protected routes are grouped under `app/(auth)/`, tab screens under `app/(tabs)/`, and deep-link screens under `app/course/[id].tsx`. Typed routes are enabled (`experiments.typedRoutes`), so all `router.push()` calls are compile-time checked.

### State Management — Zustand
Four stores handle distinct domains:

| Store | Persistence | Storage |
|---|---|---|
| `auth.store` | None (runtime only) | — |
| `bookmarks.store` | Persisted | AsyncStorage |
| `courses.store` | None (runtime cache) | — |
| `preferences.store` | Persisted | AsyncStorage |

Stores expose granular selectors so components only re-render when their specific slice changes.

### Token Storage — Expo SecureStore
Access and refresh tokens are stored exclusively in `expo-secure-store` (iOS Keychain / Android Keystore). They are never written to AsyncStorage or logs.

### HTTP Layer — Axios with 401 refresh queue
`src/api/client.ts` sets up two interceptors:
- **Request**: reads the access token from SecureStore and attaches `Authorization: Bearer`.
- **Response**: on 401, pauses all in-flight requests, calls the refresh endpoint once, re-queues pending calls with the new token, and logs out on failure. This prevents duplicate refresh races.

### Forms — React Hook Form + Zod
All forms (login, register) are validated with Zod schemas defined in `src/schemas/`. `@hookform/resolvers/zod` bridges the two. Errors are shown inline; submission is disabled until the schema passes.

### Styling — NativeWind v4 (Tailwind CSS)
All UI uses Tailwind utility classes via NativeWind. No inline `StyleSheet` objects.

### Course Content Viewer — react-native-webview
Tapping a course opens `app/course/webview/[id].tsx`. Course HTML is generated client-side by `src/utils/courseHtmlTemplate.ts` and injected into `WebView`. A `postMessage` bridge lets the web content communicate back to native.

### Local Notifications — expo-notifications (lazy-loaded)
`src/hooks/useNotifications.ts` lazy-loads `expo-notifications` via `require()` guarded by an environment check (`expo-constants`). This prevents a hard crash in Expo Go on Android (SDK 53 removed push notification support from Expo Go). Notifications degrade silently on unsupported environments; they work fully in development builds and production.

### Network Awareness — @react-native-community/netinfo
`src/hooks/useNetworkStatus.ts` watches connectivity. An `OfflineBanner` slides in via Reanimated when the device goes offline.

---

## Project Structure

```
app/
  (auth)/             # Login & Register screens (unauthenticated)
  (tabs)/             # Bottom tab screens (Home, Bookmarks, Profile)
  course/
    [id].tsx          # Course detail screen
    webview/[id].tsx  # In-app WebView course viewer
  _layout.tsx         # Root layout — auth gate + splash

src/
  api/                # Axios client + endpoint functions
  components/         # Reusable UI (auth, course cards, layout)
  constants/          # Config, colors, storage keys
  hooks/              # Custom hooks (bookmarks, courses, network, notifications)
  schemas/            # Zod validation schemas
  store/              # Zustand stores
  types/              # TypeScript interfaces
  utils/              # Storage wrappers, formatters, retry helpers
```

---

## Known Issues / Limitations

| Issue | Workaround |
|---|---|
| **Android Expo Go — notifications (SDK 53+)** | `expo-notifications` removed push support from Expo Go on Android. The app detects this at runtime via `expo-constants` and no-ops silently. Use a development build for full notification support. |
| **No remote push notifications** | Only local (scheduled) notifications are implemented. Remote push would require APNs/FCM setup and a backend. |
| **Enrollment count is random** | The `freeapi.app` products endpoint does not include enrollment data. A random number is generated client-side for display only. |
| **Course content is generated** | The WebView renders a client-generated HTML page from course metadata — there is no real video or LMS content behind it. |
| **SafeAreaView deprecation warning** | This warning originates from a transitive dependency, not app code. All app screens use `react-native-safe-area-context` correctly. |
| **No offline course caching** | Courses are fetched fresh each session. Bookmarked IDs persist locally, but course data requires a network connection to load. |

---

## Scripts

```bash
npm start          # Start Expo dev server
npm run android    # Start on Android
npm run ios        # Start on iOS
npm run web        # Start on web
npm run lint       # Run ESLint
```

---

## APK Build

The project includes an `eas.json` config for building with [EAS Build](https://docs.expo.dev/build/introduction/).

### Prerequisites

```bash
npm install -g eas-cli
eas login
```

### Build a development APK (Android)

```bash
eas build --platform android --profile development
```

This produces a debug `.apk` file with the development client, giving full access to all native features (notifications, secure store, etc.) that Expo Go restricts.

### Build a preview APK (Android)

```bash
eas build --platform android --profile preview
```

Produces a release-mode `.apk` for internal testing (no development client overlay).

### Build for production

```bash
eas build --platform android --profile production
```

Generates a signed `.aab` (Android App Bundle) for Play Store submission.

### Local builds (no EAS account required)

```bash
npx expo run:android          # Build and run locally (requires Android SDK)
npx expo run:ios              # Build and run locally (requires Xcode)
```

---

## Tech Stack

| Layer | Library | Version |
|---|---|---|
| Framework | Expo | ~54 |
| Language | TypeScript | ~5.9 |
| Navigation | Expo Router | ~6 |
| Styling | NativeWind | ^4 |
| State | Zustand | ^5 |
| Forms | React Hook Form + Zod | ^7 / ^4 |
| HTTP | Axios | ^1 |
| Secure storage | Expo SecureStore | ~15 |
| App storage | AsyncStorage | 2.2 |
| List | @legendapp/list (LegendList) | latest |
| WebView | react-native-webview | 13.15 |
| Animations | Reanimated | ~4 |
| Notifications | expo-notifications | ~0.32 |
| Network | @react-native-community/netinfo | 11.4 |
| Images | Expo Image | ~3 |

---

## API

All data comes from the public [FreeAPI](https://api.freeapi.app) service — no API key required.

| Resource | Endpoint |
|---|---|
| Register | `POST /api/v1/users/register` |
| Login | `POST /api/v1/users/login` |
| Current user | `GET /api/v1/users/current-user` |
| Refresh token | `POST /api/v1/users/refresh-token` |
| Courses (products) | `GET /api/v1/public/randomproducts` |
| Instructors (users) | `GET /api/v1/public/randomusers` |
