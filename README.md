# UPSC Tracker frontend foundation

Requires Node.js and npm. Start the backend first, then run:

```powershell
npm install
npm run dev
```

Vite proxies `/health` to the local Go API on port 8080. Copy `.env.example` to `.env.local` only if you need to set a different API base URL. This screen checks local connectivity; product screens will be added in later changes. Run `npm run build` to verify the scaffold.
