# Gyan Mitra – Firebase Migration

## Current State
- Full-stack Caffeine/ICP app with Motoko backend
- Backend stores: MediaPosts (photos, videos, notes, PDFs), Advertisements, SocialLinks
- Frontend uses ICP actor hooks (useActor, useQueries) to call backend
- Admin credentials (username/password) stored in localStorage
- File uploads go through Caffeine blob-storage (ICP)
- App deployed on ICP via Caffeine

## Requested Changes (Diff)

### Add
- `firebase` npm package (firebase v10+)
- `src/frontend/src/firebase.ts` – Firebase app initialization with provided config
- `src/frontend/src/firebaseService.ts` – All Firestore + Firebase Storage operations
- Firestore collections: `mediaPosts`, `advertisements`, `socialLinks`, `adminCredentials`
- Firebase Storage for file uploads (photos, videos, PDFs)
- `firebase.json` + `.firebaserc` at project root for Firebase Hosting deployment

### Modify
- `src/frontend/src/hooks/useQueries.ts` – Replace all ICP actor calls with Firebase Firestore queries/mutations
- `src/frontend/src/App.tsx` – Remove all ICP imports (backend.d.ts, backend.ts, ExternalBlob, useActor, useInternetIdentity), replace with Firebase hooks; admin auth from Firestore instead of localStorage; file uploads to Firebase Storage instead of ICP blob-storage
- `src/frontend/package.json` – Add firebase dependency

### Remove
- All ICP actor usage from frontend
- imports from `./backend`, `./hooks/useActor`, `./hooks/useInternetIdentity`, `./utils/StorageClient`
- `ExternalBlob` usage (replace with Firebase Storage download URLs)
- BigInt timestamps (Firebase uses JS Date/Timestamp)

## Implementation Plan
1. Add `firebase` to package.json
2. Create `src/frontend/src/firebase.ts` with initializeApp and exports for db, storage, analytics
3. Create `src/frontend/src/firebaseService.ts` with typed CRUD functions for all collections + file upload helper
4. Rewrite `useQueries.ts` using react-query + firebaseService functions (no actor dependency)
5. Rewrite `App.tsx`: remove all ICP/actor imports, use Firebase types, admin auth checks against Firestore `adminCredentials` doc, file uploads to Firebase Storage
6. Add `firebase.json` and `.firebaserc` for Firebase Hosting deployment
7. Validate (lint + typecheck + build)
