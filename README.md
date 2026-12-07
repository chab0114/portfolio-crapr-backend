# Crapr: Backend

REST API for Crapr, a marketplace for getting rid of things you no longer need and picking up things you do. The React frontend lives in [portfolio-crapr-frontend](https://github.com/chab0114/portfolio-crapr-frontend).

## Features

- Sign in with Google (OAuth) and JWT-based sessions
- Listings and offers stored in MongoDB
- Image uploads to Google Cloud Storage
- Input sanitising against NoSQL injection and XSS

## Built with

- Node.js and Express
- MongoDB with Mongoose
- Passport (Google OAuth 2.0) and JSON Web Tokens
- Multer and Google Cloud Storage
- express-mongo-sanitize, xss, cors, morgan

## Run locally

1. Install dependencies:

```bash
npm install
```

2. Copy the example settings and fill in your own values:

```bash
cp .env.example .env
```

3. Add your Google Cloud service account key as `storageCredentials.json` in the project root. The file is git-ignored and never committed.

4. Start the server:

```bash
npm run dev
```

## Settings

All settings live in `.env`. See `.env.example` for the full list: server port, MongoDB URL, CORS allow-list, JWT secret, Google OAuth client ID and secret, and the Google Cloud Storage project and bucket.