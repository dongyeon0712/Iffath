# kae.do working prototype

A copy of the friction-to-fix design where your own files are really analyzed by Claude.

## Start it
1. First time only: double-click **Sign in to Claude.command** and sign in on the page that opens.
2. Double-click **Start kae.do.command**. Keep the window that opens; closing it stops kae.do.
3. Sign up (or "Skip setup"), go to **Settings → Data sources**, add files, press **Find my problems**.

`sample-data/` has made-up files you can try first.

## What is real
- Reading your CSV, PDF, Word, text and image files, and still frames from recordings (no sound, up to 10 per video).
- The top 3 problems, evidence, causes, suggested solutions, screen sketches and engineering notes: written by Claude from those files.
- Choosing a solution and assigning it (saved in this browser only).

## Connect Google Analytics (real, read-only)
Set up once on the computer running kae.do, using the same Google Cloud project as Google sign-in.
1. At console.cloud.google.com, under **APIs & Services → Library**, turn on **Google Analytics Data API** and **Google Analytics Admin API**.
2. Under **Google Auth Platform → Data access**, add the scope `https://www.googleapis.com/auth/analytics.readonly`.
3. Under **Clients**, open your web client and add these **Authorised redirect URIs**:
   - `http://127.0.0.1:8930/api/ga/callback`
   - `http://localhost:8930/api/ga/callback`
   - for the shared link: `https://YOUR-KAEDO_HOST/api/ga/callback`
4. Copy the client ID and client secret into `~/.kaedo.env`, then restart kae.do:
   ```
   KAEDO_GOOGLE_CLIENT_ID=...
   KAEDO_GOOGLE_CLIENT_SECRET=...
   ```
5. Sign in as the admin, open **Settings → Data sources**, press **Connect** under Google Analytics, then choose the property.

While the Google app is in **Testing**, add each person under **Audience → Test users**; the connection stops after 7 days and needs Connect again. Before the public can use it, Google has to verify the app.

The access pass is saved in `~/.kaedo-data/ga.json`. **Disconnect** removes it.

## Accounts
- Create an account with your email and a password of your own.
- Each company has its own workspace and **team password**. To set up a new company, choose **Admin** and leave the team password empty: kae.do makes one. Admins see it under **Settings → People**. Everyone else in the company needs it to sign up.
- Admin: runs analyses, assigns tasks, removes people. Designer and Engineer: see results, pick solutions, add notes, move their own tasks.
- Results, choices, notes and tasks are saved on the computer running kae.do (`~/.kaedo-data`), so the team sees the same thing.
- Forgot the admin password? Delete the `.kaedo-data` folder on that computer and start again. This erases accounts and saved work.

## Home chart
The Performance chart is added up from your CSVs, not written by Claude. It needs one file with `date`, `sessions`, orders and revenue columns (for the Hearth and Co pack, `tableau_sales_daily.csv`). Add `kpi_scorecard.csv` for the KPI table and target.

## What is still simulated
- The setup questions about analytics and social connections, invitations by email, measured results. (Google sign-in is real once `KAEDO_GOOGLE_CLIENT_ID` is set.)
- Documents on the Documents or Teams tabs keep only their names. Add files under Data sources to have them read.
- "Try the demo" is invented data.

## Run it 24/7 on the always-on Mac (gaji)
1. AirDrop the project folder to gaji.
2. Double-click **Set up on gaji.command** and answer its questions. Anyone who has the link can set up a new company, and its analyses use your Claude sign-in (10 a day, shared by all companies).
3. To stop sharing, double-click **Turn off on gaji.command**.

## Update gaji from GitHub
One time, on gaji: run **Auto-update from GitHub.command** and follow it. It downloads from the public repository, so no key is needed. After that, anything pushed to the `main` branch goes live on gaji within about 5 minutes. Accounts and saved work are not touched.

Anyone who can push to the repository can change what runs on gaji, so add only people you trust.

The same page on Render needs the new `index.html` whenever it changes.
