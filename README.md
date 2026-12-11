# Voting App (React + Node + Ant Design)

## Deploy on Render (free)
1. Upload this folder to a GitHub repository (Render deploys from Git, not from a zip).
2. Render > New > Web Service > select the repo. Settings:
   - Build command: `npm run build`
   - Start command: `npm start`
   - Instance type: Free
3. Environment variables: ADMIN_USER, ADMIN_PASS, JWT_SECRET (any long random text).
   (Or use New > Blueprint, which reads render.yaml.)
4. Open https://YOUR-APP.onrender.com/admin, log in, create a poll, copy its link.

Note: data is saved in server/data.json. On Render's free plan this file is wiped on restart/redeploy.

## Run locally
```
npm run build
cd server && cp .env.example .env && npm start     # http://localhost:5000
```
For development with hot reload: run `npm start` in server and `npm run dev` in client (http://localhost:5173).
