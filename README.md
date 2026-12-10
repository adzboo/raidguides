# Raidbrief

Raidbrief is a multi-raid boss guide with Vercel Functions for its API. Add raids such as The Barrow Deeps, Mount Hyjal, and Onyxia, then add encounters and mechanic cards under each raid. Guide data is stored in Postgres, and uploaded images and clips are stored in Vercel Blob. The local Python server remains available for offline development.

## Deploy to Vercel

1. Push this folder to a Git repository and import that repository into Vercel. Set the project root to this folder.
2. In Vercel, create a Postgres database from **Storage** or the **Marketplace** and connect it to the project. Make sure `DATABASE_URL` is available to the project.
3. Open the connected database's SQL editor and run [`schema.sql`](schema.sql).
4. In Vercel **Storage**, create a **public Blob** store and connect it to this project. New connections use Vercel OIDC; the Blob SDK uses the connected store automatically.
5. In **Project Settings → Environment Variables**, add `RAIDBRIEF_ADMIN_KEY` with a long private value. Enable it for Production and Preview, then redeploy.
6. Deploy. The checked-in [`vercel.json`](vercel.json) uses `npm run build` and the `dist` output directory. The `api/` functions are deployed alongside the static site.

The guide is readable without signing in. Select **Log in**, then enter the private editor password to make changes. Editing stays locked until `RAIDBRIEF_ADMIN_KEY` is configured; the API denies writes when that setting is missing. The password is shared by editors, not individual user accounts. On the first edit, Raidbrief saves the guide currently open in that browser into the shared database. Later readers and editors use the shared version. Use **Export guide** periodically to keep a backup JSON copy.

With an OIDC-only Blob connection, files up to 3 MB are uploaded by a Vercel Function. If `BLOB_READ_WRITE_TOKEN` is also configured, larger files (up to 24 MB) upload directly from the browser. Public Blob URLs are viewable by anyone who has the guide URL.

## Local development

Install dependencies and build the Vercel frontend bundle:

```powershell
npm install
npm run build
```

To run the existing local JSON and media server instead:

```powershell
$env:RAIDBRIEF_ADMIN_KEY = 'choose-a-private-key'
python raidbrief_server.py
```

Open `http://localhost:4173`. The local server stores shared data under `raidbrief-data/`; back up that folder. The Python server is for local or self-hosted use. Vercel uses the serverless API routes and cloud storage described above.
