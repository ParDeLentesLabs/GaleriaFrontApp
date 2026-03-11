# GaleriaFrontApp

Gestión de Galeria — Frontend application for managing an art gallery. Consumes the .Net backend REST API.

## Tech Stack

- **React 19** with TypeScript
- **Vite** — build tool and dev server
- **React Router v7** — client-side routing
- **Axios** — HTTP client for backend API consumption
- **Tailwind CSS v4** — utility-first styling

## Features

- 🖼️ **Artworks** — list, view, create, edit and delete artworks with pagination
- 🎨 **Artists** — manage artist profiles (name, bio, nationality, years)
- 🗂️ **Categories** — manage artwork categories

## Getting Started

### Prerequisites

- Node.js 18+
- The GaleriaBackApp .Net API running locally or deployed

### Installation

```bash
npm install
```

### Configuration

Copy the environment example and adjust the backend API URL:

```bash
cp .env.example .env
```

Edit `.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build

```bash
npm run build
```

### Lint

```bash
npm run lint
```

## Project Structure

```
src/
├── api/            # Axios API service layer (artworks, artists, categories)
├── components/     # Reusable UI components (Navbar, ArtworkCard, etc.)
├── hooks/          # Custom React hooks (useApi)
├── pages/          # Route-level page components
└── types/          # TypeScript type definitions
```

## API Endpoints Consumed

| Resource   | Endpoints                                                      |
|------------|----------------------------------------------------------------|
| Artworks   | `GET/POST /artworks`, `GET/PUT/DELETE /artworks/{id}`          |
| Artists    | `GET/POST /artists`, `GET/PUT/DELETE /artists/{id}`            |
| Categories | `GET/POST /categories`, `GET/PUT/DELETE /categories/{id}`      |
