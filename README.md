# Comment-Post App

Teljes stack alkalmazás posztok és hozzászólások kezeléséhez, Render.com-ra deployolva.

## Architektúra

- **Frontend**: React + Vite (Bun) — posztok böngészése és hozzászólások írása
- **Backend**: Node.js + Express + Swagger UI — REST API dokumentációval

## Swagger API Dokumentáció

A backend elérhető: `https://<backend-url>/api-docs`

### Elérhető végpontok:

| Metódus | Végpont | Leírás |
|---------|---------|--------|
| GET | `/api/posts` | Összes poszt lekérdezése |
| POST | `/api/posts` | Új poszt létrehozása |
| GET | `/api/posts/:id` | Egy poszt lekérdezése |
| DELETE | `/api/posts/:id` | Poszt törlése |
| GET | `/api/posts/:id/comments` | Hozzászólások lekérdezése |
| POST | `/api/posts/:id/comments` | Új hozzászólás |
| DELETE | `/api/posts/:id/comments/:cid` | Hozzászólás törlése |

## Helyi fejlesztés

```bash
# Backend
cd backend
npm install
npm run dev

# Frontend (másik terminálban)
bun install
bun run dev
```

## Render.com Deployment

1. Push a kódot GitHub-ra
2. Render.com → New → Blueprint → válaszd ki a repót
3. A `render.yaml` automatikusan létrehozza mindkét szolgáltatást
4. A frontend `VITE_API_URL` változóba add meg a backend URL-jét

## Docker (helyi)

```bash
# Backend
cd backend
docker build -t comment-post-backend .
docker run -p 3001:3001 comment-post-backend

# Frontend
docker build -t comment-post-frontend .
docker run -p 3000:3000 -e PORT=3000 comment-post-frontend
```
