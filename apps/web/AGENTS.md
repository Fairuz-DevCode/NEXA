# Frontend Coding Agent Rules

All AI agents (Antigravity, Gemini, Copilot, etc.) working on this frontend codebase MUST strictly follow these modular architecture rules.

## Core Rules for Frontend Development

1. **Mandatory Modular Structure (`src/modules/<feature>/`)**:
   Every new or modified feature must strictly separate concerns into:
   - `services/<feature>Api.ts`: Pure asynchronous HTTP functions using `API`. No React hooks or JSX allowed here.
   - `hooks/use<Feature>.ts`: React state, side-effects (`useEffect`), handlers, and orchestrating API services. No JSX allowed here.
   - `components/`: Pure presentational / dumb UI components. Receives data and callbacks via `props`. Never call API methods directly inside components.
   - `pages/`: Thin orchestrators connecting custom hooks to presentational components.
   - `constants/`: Static configuration, options, and navigation tab items.
   - `index.tsx`: Public barrel export for the module.

2. **Never Call Raw Axios / API in Components or Hooks**:
   - Always define API requests in `services/<feature>Api.ts`.
   - Custom hooks import and invoke service functions, never raw `api.get()` or `api.post()`.

3. **`shared/` vs `modules/` Boundary**:
   - `src/shared/` contains ONLY domain-agnostic generic components (`Button`, `Modal`, `Navbar`, base `api.ts`, utils).
   - **CRITICAL**: Code inside `src/shared/` must NEVER import from `src/modules/`. Dependency flow is strictly one-way: `modules` -> `shared`.

4. **File Size & Cleanliness**:
   - Keep files concise (ideally under 150-200 lines). If a component or hook grows beyond that, decompose it into smaller sub-components or utility hooks.
   - Avoid monolithic "god-files".

5. **Reference Documentation**:
   - Refer to [frontend/rules.md](file:///home/allrole/Documents/Learning/Streetwear%20%7C%20E-commerce%20Project/frontend/rules.md) for full architecture specifications, type contracts, and examples.
