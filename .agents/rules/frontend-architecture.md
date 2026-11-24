# Frontend Architecture & Modularity Rule

Whenever generating, refactoring, or editing frontend code in `frontend/src/`:
1. Follow Feature-Driven Architecture strictly:
   - `services/`: Pure async API calls only (Axios wrapper, no React hooks/JSX).
   - `hooks/`: State & business logic only (no JSX).
   - `components/`: Presentational / dumb UI components with props only (no raw API calls).
   - `pages/`: Thin orchestrators.
   - `index.tsx`: Public barrel export.
2. Code inside `src/shared/` must NEVER import anything from `src/modules/`.
3. Never mix direct API calls (`api.get`, `api.post`) inside UI components or hooks—delegate to `services/`.
4. Keep all individual files under 200 lines by breaking them down into modular sub-units.
5. Refer to `frontend/rules.md` for complete architecture patterns.
