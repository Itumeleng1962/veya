# Veya Escapes

Curated 3–5 night South African getaways across all nine provinces, pairing accommodation with return road transport from Johannesburg.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Motion, Lucide Icons
- **Maps & Routing:** `@vis.gl/react-google-maps` (Google Maps Routes API & Advanced Markers)
- **Server:** Express + Vite middleware

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and set your Google Maps Platform API key:
   ```bash
   VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Type-check or build for production:
   ```bash
   npm run lint
   npm run build
   ```
