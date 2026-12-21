# Asthastay demo administration

Open `/admin-asthastay`. For a local preview without any Firebase environment variables, use **Fill demo login** and **Sign in**. The Vite development server holds sample leads and form submissions in memory until it restarts. Use fictional data only. Production and Vite preview have no sample login.

## Connect Firebase

1. In the [Firebase console](https://console.firebase.google.com/), create or select a project. Create the **(default)** Cloud Firestore database in production mode. Register a web app under Project settings to find its project ID and web API key.
2. In Authentication, enable **Email/Password**, create the admin user and copy the user UID. Only UIDs in the server allowlist can sign in to this panel.
3. Apply [firestore.rules](firestore.rules) in Firestore's Rules editor. In a dedicated project you can also run `firebase deploy --only firestore:rules --project YOUR_PROJECT_ID`. For a shared database, merge the two collection rules with the existing rules and ensure no overlapping rule grants access. A rules deployment replaces the active ruleset.
4. Configure the following server variables in Vercel. For local use, copy [.env.example](.env.example) to `.env.local`, fill in the values and restart Vite.

| Variable | Value |
| --- | --- |
| `FIREBASE_PROJECT_ID` | Firebase project ID |
| `FIREBASE_WEB_API_KEY` | Web API key for the same project |
| `FIREBASE_ADMIN_UIDS` | One admin UID or multiple comma-separated UIDs |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Full service account JSON as a single line, or omit when using Application Default Credentials |

Use a dedicated service account with permission to read and write Firestore documents, look up Auth users and create Firebase session cookies. See [Firebase Admin setup](https://firebase.google.com/docs/admin/setup). Keep service account keys outside the repository and the public directory. Never prefix a credential with `VITE_`. Paste raw JSON into the deployment secret field. In a local dotenv file, wrap the single-line JSON in single quotes to preserve escaped newlines.

5. Deploy the Vite app and both [admin](api/admin.js) and [demo](api/demo-requests.js) API functions over HTTPS. Static hosting of `dist` alone cannot run the APIs. Test a form submission and check **Demo Requests → New**. Verify that a non-admin user cannot sign in.

## How requests are stored

The demo popup and homepage form post to `/api/demo-requests`. The server validates the fields and creates a document under `demoRequests/{id}` with source Website, status New and no assignee. An existing `VITE_FORM_ENDPOINT` receives a best-effort copy after saving. Leave it unset to use only Firestore.

The [Firebase adapter](server/firebase.js) uses the server Admin SDK. [Firestore rules](https://firebase.google.com/docs/firestore/security/get-started) block direct client access. The server checks the UID allowlist and validates [Firebase session cookies](https://firebase.google.com/docs/auth/admin/manage-cookies) on each admin request. Sessions last eight hours. Sign-out clears the browser cookie.

Each API write also updates `adminState/demoRequests` in the same transaction. The active dashboard checks this marker every 15 seconds and when the tab regains focus. It only reloads the collection after a change. Refresh pauses during edits. Reload the page after manual edits in the Firebase console.

Confirmed demo times use IST. Conversion records an onboarding handoff. PMS account provisioning, meeting creation and sending invitations remain manual.

## Tests

- Run `node --test tests/admin.test.js` for validation, preview sessions and lead workflows.
- With the Firebase CLI and Java installed, run `firebase emulators:exec --only "auth,firestore" --project demo-asthastay "node --test tests/firebase.integration.js"` for the isolated Firebase integration test.
- Run `npm run build` to build the website.
