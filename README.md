# SocialSphere

A responsive mini social-post application built for the 3W Business Full Stack Internship assignment. The interface uses a custom CSS design system (no Tailwind), with a React frontend and an Express/MongoDB API.

## Included
- Email/password signup and login; passwords are hashed with bcrypt.
- JWT-protected API routes.
- Create text-only, image-only, or combined posts.
- Public feed with server-side pagination.
- Like/unlike and comments; usernames are embedded in each post document.
- Delete your own posts.
- Responsive desktop/mobile layout, search across loaded posts, loading and empty states.
- Exactly two application collections/models: `users` and `posts`. Likes and comments are embedded subdocuments in `posts`.

## Requirements
- Node.js 18.18+ (Node 20 LTS recommended)
- MongoDB Atlas database or local MongoDB
- Cloudinary account for image uploads (unsigned upload preset)

## Run locally

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
```
Set `MONGODB_URI`, a long random `JWT_SECRET`, and `CLIENT_URL=http://localhost:5173` in `backend/.env`.

```bash
npm run dev
```
The API starts at `http://localhost:5000`. Check `http://localhost:5000/api/health`.

### 2. Frontend (new terminal)
```bash
cd frontend
npm install
cp .env.example .env
```
Set `VITE_API_URL=http://localhost:5000/api`. For image uploads, also set `VITE_CLOUDINARY_CLOUD_NAME` and `VITE_CLOUDINARY_UPLOAD_PRESET` using an unsigned image upload preset from Cloudinary.

```bash
npm run dev
```
Open `http://localhost:5173`.

## API
| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/health` | No | Health check |
| POST | `/api/auth/signup` | No | Create account |
| POST | `/api/auth/login` | No | Sign in |
| GET | `/api/auth/me` | Yes | Current account |
| GET | `/api/posts?page=1&limit=8` | Yes | Public feed (authenticated viewer) |
| POST | `/api/posts` | Yes | Create post `{ text?, imageUrl? }` |
| POST | `/api/posts/:id/like` | Yes | Toggle like |
| POST | `/api/posts/:id/comments` | Yes | Add comment `{ text }` |
| DELETE | `/api/posts/:id` | Yes | Delete own post |

## Deployment

### MongoDB Atlas
Create one database. The application creates only the `users` and `posts` collections when first used. Add the Render outbound access policy as appropriate in Atlas Network Access; for a quick demo, Atlas allows `0.0.0.0/0`, but restrict access where possible.

### Backend on Render
- Create a **Web Service** from the GitHub repository.
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL), `NODE_ENV=production`.

### Frontend on Vercel
- Import the same repository.
- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: `VITE_API_URL` (your Render API URL + `/api`), `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`.

After deployment, update backend `CLIENT_URL` to the exact Vercel origin and redeploy/restart the backend.

## Security and scope notes
- Passwords are never returned by the API and are stored as bcrypt hashes.
- Keep `.env` files out of Git. Only `.env.example` files are included.
- Image files are hosted by Cloudinary; MongoDB stores the secure image URL.
- The two-collection requirement is met: user and post data only. Likes and comments are nested within post documents.
- This is an internship assignment application, not a production-hardened public social network. Before public launch, add email verification, account recovery, moderation/reporting, stricter upload controls and automated integration tests.
