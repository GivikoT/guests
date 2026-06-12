# VIP მოწვევა 🍷 — supra check-in

A playful, mobile-first **VIP guest check-in** for a Georgian *supra*. Each guest
types their name, answers a personalized trivia question (inside jokes), and on a
correct answer gets a red-carpet celebration, their own song, and the real party
details. Every check-in is logged to a Google Sheet, and the host gets a live
admin view.

Plain **HTML + CSS + vanilla JS** — no build step, no framework. Deploy as static
files to **GitHub Pages** or **Vercel**.

```
invitation/
├── index.html      ← the app
├── styles.css      ← VIP lounge theme (mobile-first)
├── script.js       ← all logic + editable CONFIG at the top
├── Code.gs         ← Google Apps Script backend (paste into Apps Script)
├── songs/          ← one mp3 per guest
└── README.md       ← you are here
```

---

## ✏️ Everything you'll edit lives at the top of `script.js`

Open [script.js](script.js) and look at the **CONFIG** block:

| Constant | What it is |
|---|---|
| `WEB_APP_URL` | **Paste your Apps Script `/exec` URL here** (step 1 below). Leave as-is and the site still works — it just won't log or show the admin board. |
| `ADMIN_SECRET` | Secret for the host-only admin board. Default `"giviko"`. **Change it.** |
| `PARTY` | Address, door code, floor, time, what to bring, Google Maps URL. |
| `GUESTS` | The guest list, questions, answers, `reveal` strings, `hint` placeholders, song paths. |
| `COPY` | All the Georgian UI strings. |

> The `hint` field on every guest is a placeholder (`"(ჰინტს ჩავწერ მე)"`).
> **Rewrite these with your real jokes** before tomorrow — they show up after the
> 1st/2nd wrong answer.

---

## 1) Backend — Google Apps Script (the Sheet logger)

1. Go to <https://sheets.google.com> and create a **new blank Google Sheet**
   (e.g. name it *VIP Check-ins*). Leave it empty — the script writes the header row.
2. In that sheet: **Extensions → Apps Script**.
3. Delete any starter code, then **paste the entire contents of [Code.gs](Code.gs)**.
   Save (💾).
4. Click **Deploy → New deployment**.
5. Click the gear ⚙️ next to "Select type" → choose **Web app**.
6. Set:
   - **Description:** anything (e.g. `vip`)
   - **Execute as:** **Me**
   - **Who has access:** **Anyone**
7. Click **Deploy**. Authorize when prompted (it's your own script — *Advanced →
   Go to project → Allow*).
8. Copy the **Web app URL** — it ends in **`/exec`**.
9. Paste it into `WEB_APP_URL` in [script.js](script.js):
   ```js
   const WEB_APP_URL = "https://script.google.com/macros/s/AKfyc.../exec";
   ```

> ⚠️ **Re-deploying creates a NEW URL.** If you change `Code.gs` later, use
> **Deploy → Manage deployments → ✏️ Edit → Version: New version** to keep the
> **same** URL. A fresh **New deployment** gives a different `/exec` URL that you'd
> have to paste again.

Test it: open `<your /exec URL>` in a browser — you should see `{"ok":true,"rows":[]}`.

---

## 2) Songs

Drop one mp3 per guest into the [songs/](songs/) folder. The app plays
`guest.song` on a correct answer (missing file → fails silently, no error).

**The paths in `GUESTS` already match the files in your `songs/` folder:**

| Guest | Plays |
|---|---|
| სოფო | `songs/sopo.mp3` |
| ქეთი (წულაძე) | `songs/keti.mp3` |
| ქეთო (მესაბლიშვილი) | `songs/keto.mp3` |
| ანა | `songs/ana.mp3` |
| ლიკა | `songs/lika.mp3` ⚠️ **not added yet — add it or her song stays silent** |
| ლაშა | `songs/lasha.mp3` |
| გიორგი | `songs/gio.mp3` |
| ტატო | `songs/tato.mp3` |
| ოთო | `songs/oto.mp3` |
| ალექსა | `songs/alex.mp3` |
| გიგიშა | `songs/gigisha.mp3` |

> Your folder uses `gio.mp3` / `alex.mp3` (not `giorgi` / `aleksa`), so the
> `song` paths in `GUESTS` were set to match. If you rename a file, update its
> `song:` path too. **Add `lika.mp3`** to give Lika her song.

---

## 3) Deploy to GitHub Pages

1. Create a new GitHub repo (e.g. `vip-supra`).
2. Push these files to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "VIP supra check-in"
   git branch -M main
   git remote add origin https://github.com/<you>/vip-supra.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages**.
4. Under **Build and deployment → Source**, pick **Deploy from a branch**.
5. Branch: **`main`**, folder: **`/ (root)`** → **Save**.
6. Wait ~1 min; your public URL appears at the top, like
   `https://<you>.github.io/vip-supra/`. Share that link with guests.

---

## 4) Deploy to Vercel (alternative)

**Via the dashboard:**
1. Push to GitHub (step 3 above), then go to <https://vercel.com> → **Add New → Project**.
2. **Import** your repo.
3. **Framework Preset:** **Other**. **Build Command:** leave empty.
   **Output Directory:** leave empty (root). **Install Command:** leave empty.
4. **Deploy** → you get a URL like `https://vip-supra.vercel.app`.

**Or via CLI** (from this folder):
```bash
npm i -g vercel
vercel        # answer prompts; framework = Other, no build command
vercel --prod # promote to the production URL
```

---

## 5) Admin — live VIP list (host only)

Open your site with the secret query param:

```
https://<your-site-url>/?admin=giviko
```

(replace `giviko` with whatever you set `ADMIN_SECRET` to — **change it first!**)

You'll see a live board of everyone who's checked in: name, surname, status, time,
plus counts (e.g. *"8 დადასტურებული · 1 ვერ მოვა"*). It auto-refreshes every ~15s and
reads the Sheet via **JSONP** (so no CORS headaches). Any wrong/absent `?admin=`
value just shows the normal invite.

---

## How the check-in works (quick reference)

- **Name match** — case-insensitive, trimmed, accepts Georgian + Latin spellings.
- **Two "Keti"s** — typing *Keti / ქეთი / Keto / Ketevani / ქეთო / ქეთევანი* pops a
  modal: **წულაძე** → guest #2, **მესაბლიშვილი** → guest #3. They're reachable
  **only** through that modal (or by full surname), never by first name alone.
- **Answer match** — case-insensitive, trimmed, "contains" (any listed answer).
- **Wrong answers** — 1st/2nd show the playful denial + that guest's `hint`;
  from the **3rd** on it also reveals the answer letter-by-letter (never the last
  letter). Unlimited retries.
- **Correct** — full-screen spotlight + confetti + their song + the party card,
  then the row is logged to the Sheet (fire-and-forget; the celebration always shows).
- **Lika (in Spain)** — passes + gets her song, but sees a special message instead
  of the party details, and is logged as **"Can't attend (Spain)"**.

Enjoy the supra! 🍷
