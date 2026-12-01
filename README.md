# BaatCheet

BaatCheet is a responsive, real-time chat application for meeting people, building friendships, and staying connected through messaging and video calls.

**Live application:** [https://letsbaatcheet.onrender.com](https://letsbaatcheet.onrender.com)

## Features

- Public landing page introducing BaatCheet and helping new users get started.
- Sign up, log in, and complete a user profile.
- Discover people and send or accept friend requests.
- Chat in real time with message reactions, replies/threads, and an emoji picker.
- See unread-message counts and sender details in notifications.
- Start video calls with friends. Screen sharing is available on supported desktop devices; the control is hidden on mobile devices where it is unsupported.
- Use the responsive interface on desktop and mobile, with selectable themes.
- Clear a conversation from your own view without clearing the other participant's message history.

## Technology

- **Frontend:** React, Vite, React Router, TanStack Query, Tailwind CSS, and DaisyUI.
- **Backend:** Node.js, Express, and Mongoose.
- **Data and realtime services:** MongoDB for application user data and friend requests; Stream Chat for messaging and Stream Video for calls.

## Run locally

### Requirements

- Node.js and npm
- MongoDB connection string (local MongoDB or MongoDB Atlas)
- A Stream application with Chat and Video enabled

### Configure environment variables

Create `backend/.env`:

```env
PORT=5001
MONGODB_URI=mongodb://localhost:27017/baatcheet
JWT_SECRET_KEY=replace-with-a-long-random-secret
STREAM_API_KEY=your-stream-api-key
STREAM_API_SECRET=your-stream-api-secret
```

Create `frontend/.env`:

```env
VITE_STREAM_API_KEY=your-stream-api-key
```

Use the same Stream API key in both files. Keep `STREAM_API_SECRET`, `JWT_SECRET_KEY`, and database credentials on the backend only. Do not commit real credentials.

### Install and start

Install dependencies:

```bash
npm install --prefix backend
npm install --prefix frontend
```

Run the backend and frontend in separate terminals:

```bash
npm run dev --prefix backend
```

```bash
npm run dev --prefix frontend
```

Open [http://localhost:5173](http://localhost:5173). The Vite development server proxies `/api` requests to the backend at `http://localhost:5001`.

## Deployment

The production Express server serves the built frontend and the API from the same origin. On Render, configure:

- **Build command:** `npm run build`
- **Start command:** `npm start`
- **Environment:** `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET_KEY`, `STREAM_API_KEY`, `STREAM_API_SECRET`, and `VITE_STREAM_API_KEY`

Render provides the `PORT` environment variable in production. Set `VITE_STREAM_API_KEY` for the frontend build as well as `STREAM_API_KEY` for the backend.

## Data and privacy

User accounts and friend requests are stored in MongoDB. Chat messages are sent to and stored by Stream Chat; this application does not implement end-to-end encryption. The per-user clear-chat action clears history only for the current user's view, not for the other participant.

## Checks

```bash
npm --prefix frontend run lint
npm --prefix frontend run build
```