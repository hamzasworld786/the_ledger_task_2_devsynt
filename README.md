# The Ledger — a vanilla JavaScript to-do list

A fully functional to-do list app built with plain HTML, CSS, and JavaScript (no frameworks). Tasks are stored in the browser's `localStorage`, so they persist across page refreshes.

**Live demo:** *add your GitHub Pages link here once deployed*

## Features

- **Add tasks** — type a task and click "File it" (or press Enter)
- **Edit tasks** — click a task's text (or the "Edit" button) to edit it in place; press Enter or "Save" to confirm, or Escape / "Cancel" to back out
- **Delete tasks** — remove a single task with the "Delete" button
- **Mark complete / incomplete** — toggle a task's status with the stamp button ("Open" ↔ "Settled")
- **Clear settled items** — bulk-remove all completed tasks at once
- **Persistent storage** — all tasks are saved to `localStorage` on every change and reloaded automatically when the page opens

## Tech stack

- HTML5
- CSS3 (custom properties, CSS Grid, no framework)
- JavaScript ES6+ (arrow functions, template literals, array methods like `map`/`filter`, `localStorage` API)

No build tools, bundlers, or dependencies — open `index.html` and it runs.

## Project structure

```
todo-app/
├── index.html   # markup / structure
├── style.css    # styling (ledger / notebook visual theme)
├── script.js    # app logic: state, rendering, events, localStorage
└── README.md
```

## How it works

- Each task is stored as an object: `{ id, text, completed, createdAt }`.
- The full task array is kept in memory as `tasks` and re-rendered from scratch on every change — a simple, predictable "single source of truth" pattern.
- After every add / edit / delete / toggle, `tasks` is written to `localStorage` as a JSON string under the key `ledger.tasks.v1`.
- On page load, the app reads that key back out of `localStorage` and parses it to rebuild the list, so your tasks are still there after a refresh (or if you close and reopen the tab).
- If `localStorage` is empty or unavailable (e.g. private browsing edge cases), the app simply starts with an empty ledger instead of crashing.

## Running locally

1. Clone this repository:
   ```bash
   git clone https://github.com/<your-username>/<your-repo>.git
   cd <your-repo>
   ```
2. Open `index.html` directly in your browser, **or** serve it locally:
   ```bash
   npx serve .
   ```
3. Start adding tasks — refresh the page and they'll still be there.

## Deploying with GitHub Pages

1. Push this repository to GitHub.
2. Go to **Settings → Pages**.
3. Under "Build and deployment", set the source to your default branch (e.g. `main`) and the root folder.
4. Save — GitHub will publish the site at `https://<your-username>.github.io/<your-repo>/`.

## Possible next steps

- Drag-and-drop reordering
- Due dates / priority levels
- Filter view (All / Active / Completed)
- Sync across devices with a backend instead of `localStorage`

## License

Free to use for learning purposes.
