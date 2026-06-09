Deploy server (quick option — Render)

1) Create account on https://render.com and connect your GitHub repo.
2) Create a new Web Service -> "Connect a repository" -> select this repo.
3) Build command: leave empty or set to `pip install -r requirements.txt`.
   Start command: `python server.py` (Procfile is present so Render will use it).
4) Add Environment Variable `IMGBB_KEY` with your imgbb API key (do NOT commit it to repo).
5) Deploy. Render will provide a public URL (e.g. https://your-app.onrender.com).

Integration with GitHub Pages front-end
- Keep frontend on GitHub Pages. Change API requests in `script.js` to use the full backend URL, for example:
  `const API_BASE = 'https://your-app.onrender.com';` then use `fetch(API_BASE + '/api/products')`.
- Or (optional) move frontend to the same host for same-origin convenience.

Alternatives
- Supabase / Firebase: replace server with managed BaaS (auth, DB, storage). Good if you prefer managed services.
- Vercel / Netlify Functions: convert endpoints to serverless functions (Node.js) and deploy alongside frontend.

If you want, я подготовлю изменения `script.js` чтобы подставлять `API_BASE` из конфигурации и дам точные инструкции по привязке URL после деплоя.