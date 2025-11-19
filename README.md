# Scep Consulting Ltd AI Poster Maker

This is a full-stack application for generating agricultural posters using Google Gemini AI.

## Project Structure

The project follows a common monorepo structure:

-   **Frontend (Root):** The main directory contains the React/Vite frontend application (`App.tsx`, `components/`, `public/`, etc.).
-   **Backend (`/backend`):** The `backend` folder contains the Node.js/Express server that handles API requests and API key security.

## How to Run Locally

You need to run **two** separate terminals to use this app.

### 1. Start the Backend (Server)
This handles the AI processing.

```bash
cd backend
npm install
npm start
```
*You should see: "Backend server running on port 5000"*

### 2. Start the Frontend (UI)
This launches the web page.

Open a **new** terminal window in the project root:

```bash
npm install
npm run dev
```
*Open the URL shown (usually http://localhost:5173) in your browser.*

## Environment Setup

Ensure you have a `.env` file in the root directory with your API key:

```
API_KEY=your_google_gemini_api_key
```

## Deployment

When deploying to production (e.g., Vercel, Render, Heroku):

1.  **Frontend:** Deploy the root directory as a generic Vite/React app.
2.  **Backend:** Deploy the `backend` subdirectory as a Node.js service.
3.  **Configuration:** Set the `VITE_API_URL` environment variable in your frontend deployment to point to your deployed backend URL.
