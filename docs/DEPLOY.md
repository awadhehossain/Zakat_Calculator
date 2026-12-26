# Setting up Google sign-in and going live

The calculator, the report and the giving page work without any of this.
Do steps 1 to 3 if you want Google sign-in and saved records. Do step 4 to put the site online.

## 1. Create the Firebase project

1. Open the [Firebase console](https://console.firebase.google.com) and create a project. Google Analytics is not needed, leave it off.
2. **Authentication → Get started → Sign-in method → Google → Enable.** Choose your support email and save.
3. **Firestore Database → Create database.** Choose **production mode** and a location near your users, such as `asia-south1` (Mumbai). The location cannot be changed later.
4. **Project settings → Your apps → Web (`</>`)**. Register the app and copy the `firebaseConfig` values.

## 2. Add the config to your computer

```bash
cp .env.example .env.local
```

Fill in `.env.local` with the values from step 1.4, then restart `npm run dev`. A sign-in button appears in the header.

These values identify the project and are visible in every web app, so they are not passwords. Your data is protected by the rules in the next step.
Never put a **service account key** in this project.

## 3. Publish the security rules

The rules in `firestore.rules` let each user reach only their own records.

```bash
npx firebase-tools login
npx firebase-tools deploy --only firestore:rules --project YOUR_PROJECT_ID
```

You can also paste the file into **Firestore Database → Rules → Publish** in the console.

To test the rules on your computer first (needs Java 21 or newer):

```bash
npm run test:rules
```

> [!IMPORTANT]
> Do not share the site before the rules are published.

## 4. Put it on Vercel

1. Open [vercel.com/new](https://vercel.com/new) and import the GitHub repository. Vercel recognises Vite, so leave the build settings alone.
2. Under **Environment Variables**, add the six `VITE_FIREBASE_...` values from your `.env.local`.
3. Press **Deploy**.
4. In Firebase, open **Authentication → Settings → Authorized domains** and add your Vercel address, such as `your-app.vercel.app`. Without this, Google sign-in fails.

Every push to `main` now updates the site.

## 5. Check the live site

- [ ] The calculator gives ৳12,500 for ৳5,00,000 in cash
- [ ] Google sign-in works, and a saved calculation is still there after a reload
- [ ] A second Google account does not see the first one's records
- [ ] "Download PDF" gives a readable report in both languages
- [ ] The three foundation links open the right pages
- [ ] It feels smooth on your own phone

## Looking after it

| When | What to do |
|---|---|
| Gold and silver prices change | Update prices **and dates** in `src/config/prices.ts`. The app warns users once they are two weeks old |
| Every few months, and before Ramadan | Open the links in `src/lib/foundations.ts` and check that they still lead to the zakat pages |
| Before you announce the site | Ask a qualified mufti to review the rules, the short verse meanings and the lists of who can receive zakat |

## If something goes wrong

| Problem | Likely cause |
|---|---|
| No sign-in button | One of the `VITE_FIREBASE_...` values is missing. On Vercel, redeploy after adding them |
| `auth/unauthorized-domain` in the browser console | The address is missing in Authorized domains (step 4.4) |
| "That could not be saved" | The rules are not published yet, or the device is offline |
| Sign-in window does not open | The browser blocked pop-ups |
| Drawing instead of 3D | The device has no WebGL2, is saving data, or is too slow. This is on purpose |
