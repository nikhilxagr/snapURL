# Contributing to snapURL

Thank you for your interest in contributing to **snapURL**. Whether you are fixing a bug, improving edge-case handling, or refining the UI, follow this guide to keep changes clean and easy to review.

---

## Development Setup

1. **Fork and clone** the repository:
   ```bash
   git clone https://github.com/nikhilxagr/snapurl-URL-SHORTNER.git
   cd "snapurl-URL-SHORTNER"
   ```

2. **Install dependencies** in both workspaces:
   ```bash
   npm install --prefix BACKEND
   npm install --prefix FRONTEND
   ```

3. **Configure environment variables** using the templates:
   - Copy `BACKEND/.env.example` to `BACKEND/.env`
   - Copy `FRONTEND/.env.example` to `FRONTEND/.env`
   - Note: `REDIS_URL` is optional locally (falls back to L1 in-memory cache and direct MongoDB writes), and `MONGODB_URI` falls back to `mongodb-memory-server` in development if omitted.

4. **Start the dev servers**:
   ```bash
   npm run dev --prefix BACKEND
   npm run dev --prefix FRONTEND
   ```

---

## Pull Request Workflow

1. Create a focused branch from `main`:
   ```bash
   git checkout -b fix/short-descriptive-name
   ```
2. Keep frontend and backend changes scoped and avoid committing `.env`, `node_modules`, or `dist` artifacts.
3. Verify your changes before opening a PR:
   ```bash
   # Backend syntax check
   node --check BACKEND/app.js

   # Frontend build & lint
   npm run build --prefix FRONTEND
   npm run lint --prefix FRONTEND
   ```
4. Write clear, concise commit messages describing **what** changed and **why**.
5. Open a pull request against `main` with reproduction steps (and screenshots for UI updates).

---

## Reporting Issues

- Check existing [GitHub Issues](https://github.com/nikhilxagr/snapurl-URL-SHORTNER/issues) first to avoid duplicates.
- Include steps to reproduce, expected vs actual behavior, and relevant logs or browser console errors.
- Do not share secret keys, database URIs, or user tokens in public issues.

---

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
