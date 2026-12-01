# SplitMate - Group Expense Splitter

## Project structure

- `frontend/src/App.jsx`: React Router route definitions only.
- `frontend/src/pages/`: each page UI and its page-specific styles. Pages read shared state through `useApp()`.
- `frontend/src/context/AppContext.jsx`: shared application state, API requests, and feature actions.
- `frontend/src/components/`: reusable layout, modal, and UI components.
- `backend/config/`: MySQL connection configuration.
- `backend/controllers/`: request handlers.
- `backend/routes/`: API route definitions.
- `backend/middleware/`: authentication middleware.
- `backend/utils/`: email and settlement helpers.

## Run locally

### Backend
Open a terminal in `backend` and run:

```bash
npm install
npm test
npm run dev
```

### Frontend
Open another terminal in `frontend` and run:

```bash
npm install
npm run dev
```

Keep your existing MySQL database and `.env` values. Do not commit `.env` credentials to a public repository.
