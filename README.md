# starter-expo

An Expo (React Native) app on Pluggie, built with Expo Router. It is the skeleton of the `expo` kit:
the SDK is installed and wired, email and password sign-in works (with a mailed confirm code and an
MFA step when the server asks for them), the session lives in the device's secure store, and one
signed-in screen lists, adds and live-updates a `todos` collection. Delete that screen and start your app.

## Five minutes

1. Create the app: `git clone https://github.com/pluggie-app/starter-expo my-app` (or
   `pluggie init my-app --kit expo`), then `cd my-app && npm install`.
2. Create the collections: `pluggie config apply -f pluggie.yaml`. It makes `todos`, readable and
   writable by the signed-in owner only.
3. Mint a publishable key for the environment: `pluggie tokens create --scope delivery`. It starts
   with `plg_pk_` and is safe in an app.
4. `cp .env.example .env` and fill in `EXPO_PUBLIC_PLUGGIE_ENVIRONMENT` and `EXPO_PUBLIC_PLUGGIE_PUBLISHABLE_KEY`.
   A phone or emulator must be able to reach `EXPO_PUBLIC_PLUGGIE_URL`, so `localhost` will not do.
5. `npx expo start`, then press `i`, `a` or `w`, or scan the code with Expo Go.

Only `EXPO_PUBLIC_*` values are bundled into the app, so never put a project or management token in `.env`.
`npm run build` exports the web build, `npm run typecheck` checks types and `npm test` runs the unit tests.

## Where to go next

- `pluggie.push.register({ token, platform })`: register the device for push (get the token with `expo-notifications`).
- `pluggie.collection("todos").upload(file, { field, entryId })`: store a file and attach it to an entry.
- `pluggie.services.*`: every service operation an end user may call, typed.
- The [demo apps](https://github.com/pluggie-app/demos), built on this kit.

## Folder structure

```
app.json                   Expo config (plugins, web output)
pluggie.yaml               the collections this app needs, as config-as-code
.env.example               the public settings to copy to .env
app/
  _layout.tsx              session provider and the guard: signed-out users see (auth), signed-in users (app)
  (auth)/sign-in.tsx       sign in, sign up, confirm code, MFA code
  (app)/index.tsx          the signed-in home: a live todo list
lib/
  pluggie.ts               the one client, created from the environment (import { pluggie } from it)
  env.ts                   parses the EXPO_PUBLIC_* settings, with a clear error when one is missing
  storage.ts               the SDK's session storage on expo-secure-store (localStorage on web)
  session.tsx              SessionProvider and useSession, following auth.onChange
  sign-in-flow.ts          which form comes next after a sign-in or sign-up answer
```

## API reference

On your Pluggie site (`https://pluggie.app`, or your own origin): [`/docs/api`](https://pluggie.app/docs/api) and `/docs/api/<service id>`; OpenAPI at `/api-reference/openapi/all.json`; Postman at `/api-reference/postman/all.postman_collection.json` with `/api-reference/postman/pluggie.postman_environment.json` (set `baseUrl` and `token` to your own).

## License

MIT
