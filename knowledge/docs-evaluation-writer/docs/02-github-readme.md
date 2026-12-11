# GitHub: About READMEs
Source: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes

- A README "is often the first item a visitor will see." It typically covers: **what the project does, why it is useful, how users can get started, where to get help, who maintains and contributes.**
- GitHub shows the README from `.github/`, then the repo root, then `docs/` (first found wins). Content beyond **500 KiB** is truncated.
- GitHub auto-generates a table of contents from headings ("Outline" menu); every heading gets a linkable anchor.
- Use **relative links** and image paths (e.g. `[How it works](how-it-works.html)`, `docs/…`): GitHub rewrites them per branch; absolute links may break in clones. Link text must be on one line.
- "A README should only contain information necessary for developers to get started using and contributing"; longer docs belong elsewhere (our docs/ folder).

## For this project
Our root README.md is shown (root comes before docs/). Combine GitHub's list with the brief's required items: what, who, techniques, **file per technique**, live URL, how to run locally, privacy note.
