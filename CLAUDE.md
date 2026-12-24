# Farm Road Trip

## API keys
- `CARTO_API_KEY` is already set as an environment variable in Netlify. That is the main copy for the live site.
- Locally it comes from `.env`, which is git-ignored. A missing `.env` means only that this checkout lacks a copy, not that the project has no key. Ask the user to copy the value from Netlify.
- Never commit a key or write one into source, docs or commit messages.
- See "API keys" in `README.md` for replacing a key or adding another.
