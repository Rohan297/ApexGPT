# ApexGPT

A ChatGPT-style chat app built with the MERN stack (MongoDB, Express, React, Node) and the OpenAI API.

## Features
- Multi-turn conversations: the model sees recent chat history, not just the last message
- Saved chat threads in MongoDB (create, switch, delete)
- Markdown rendering with syntax-highlighted code blocks
- Typing animation for replies
- Basic protection: rate limiting, input validation, restricted CORS

## Setup

**Requirements:** Node.js 18+, a MongoDB database (Atlas or local), an OpenAI API key.

### 1. Backend
```bash
cd Backend
npm install
cp .env.example .env     # then fill in OPENAI_API_KEY and MONGODB_URI
npm run dev              # or: npm start
```

### 2. Frontend
```bash
cd Frontend
npm install
cp .env.example .env     # optional: set VITE_API_URL if the backend isn't on localhost:8080
npm run dev
```
Open http://localhost:5173.

## Environment variables

| Variable | Where | Description |
|---|---|---|
| `OPENAI_API_KEY` | Backend | Your OpenAI API key (required) |
| `MONGODB_URI` | Backend | MongoDB connection string (required) |
| `PORT` | Backend | Server port (default `8080`) |
| `CLIENT_ORIGIN` | Backend | Allowed frontend origin for CORS (default `http://localhost:5173`) |
| `OPENAI_MODEL` | Backend | Model name (default `gpt-4o-mini`) |
| `VITE_API_URL` | Frontend | Backend URL (default `http://localhost:8080`) |

Never commit your `.env` file.

## API

| Method | Route | Description |
|---|---|---|
| GET | `/api/thread` | List all threads |
| GET | `/api/thread/:threadId` | Get messages of a thread |
| DELETE | `/api/thread/:threadId` | Delete a thread |
| POST | `/api/chat` | Body: `{ threadId, message }` returns `{ reply }` |

## Known limitations
- No user accounts: all threads are shared by everyone who can reach the backend. Add authentication before deploying publicly.
