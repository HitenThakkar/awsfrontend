# Cloud E-commerce Frontend (Updated UI)

React + Vite single page app that talks to the backend API Gateway.

## Setup

```bash
cd frontend
npm install
cp .env.example .env
# edit .env and set your real API url:
# VITE_API_BASE=https://kdt332bboj.execute-api.us-east-1.amazonaws.com/dev
npm run dev
```

## Build

```bash
npm run build
```

Upload the contents of `dist/` to an S3 bucket configured for static website hosting.
