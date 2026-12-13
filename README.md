# PaperSage

PaperSage creates research paper summaries using the Gemini API.

## Setup

Install dependencies and add your Gemini API key to `.env.local` in the project root:

```bash
npm install
```

```env
GEMINI_API_KEY=your_api_key_here
```

`.env.local` is excluded by `.gitignore`; do not commit or share your API key.

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available scripts

- `npm run dev` starts the local development server.
- `npm run build` creates a production build.
- `npm run start` serves the production build.
- `npm run lint` runs ESLint.
