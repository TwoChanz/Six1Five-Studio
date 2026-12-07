# Six1Five Dev Workspace — Layout & Conventions

Goal: separate dev spaces, one place for every repo, nothing fragile synced by OneDrive.

## 1. Two roots, two jobs

| Root | Holds | Why |
|---|---|---|
| `C:\dev\` (local, **not** OneDrive) | Git clones, build output, `node_modules`, scratch work | OneDrive syncing `.git/` and `node_modules/` causes conflicts, locks and slowdowns, and can corrupt repos. A short path also avoids Windows' 260-char limit. |
| `OneDrive\...\Six1Five\` (synced) | Non-code material: PRDs, research, client files, brand assets, exported reports | Gets backup and cross-device sync, which documents benefit from. |

Your current path (`OneDrive\Desktop\Six1Five\Development\Projects\...`) mixes both. Move *code* to `C:\dev`, keep *docs* in OneDrive. **Git + a remote (GitHub) is the backup for code**, not OneDrive.

## 2. `C:\dev` layout (organised by purpose, not by tech stack)

```
C:\dev\
  six1five\        company products & site (each folder = its own git repo)
    six1five-studio\          portfolio site
    radio-skills-trainer\     Radio Skills Simulator
  clients\         client work, one folder per client (keep client code isolated)
  personal\        your own side projects
  sandbox\         throwaway experiments; safe to delete; never put real secrets here
  _archive\        finished/dormant repos moved out of the way (not deleted)
  _tools\          these scripts, shared templates
```

Rules
1. **One repo = one folder = one purpose.** No repos nested inside repos.
2. Folder names: `kebab-case`, no spaces, match the GitHub repo name.
3. Group folders (`six1five`, `clients`, ...) are *not* repos and have no `.git`.
4. Nothing from `sandbox\` becomes a product without being moved into a proper repo.
5. Archive, don't delete: move to `_archive\<yyyy>-<name>` once a repo is dormant.

## 3. Every repo gets the same baseline

`README.md` (what / run / test), `.gitignore`, `.editorconfig`, `.gitattributes` (LF line endings), `.nvmrc` (Node version), `.env.example` (never `.env`), and a `docs/` folder. `new-project.ps1` creates these.

## 4. Git hygiene

- **Per-folder identity** so client/personal commits use the right email — `init-workspace.ps1` writes `includeIf` stubs into `~/.gitconfig`; fill in the name/email in `C:\dev\<group>\.gitconfig`.
- Default branch `main`; short-lived feature branches; open PRs even when solo.
- Secrets: `.env` stays local and ignored; commit only `.env.example`. Rotate anything ever committed.
- Commit `package-lock.json`; use the Node version in `.nvmrc` (nvm-windows or fnm).

## 5. Separate *dev spaces* (isolation)

- Per-repo dependencies only (`node_modules` local; avoid global installs).
- Per-repo `.env.example` + separate dev/prod credentials and databases.
- Optional next steps: a Dev Container or WSL2 distro per client when you need isolated toolchains; VS Code workspaces (`*.code-workspace`) per group.

## 6. Using the scripts (PowerShell 5.1+ or 7)

```powershell
# 1. Preview, then create the layout
.\init-workspace.ps1 -WhatIf
.\init-workspace.ps1

# 2. Start a new project (creates folder, baseline files, git init)
.\new-project.ps1 -Name radio-skills-trainer -Group six1five

# 3. Move an existing repo (close editors first)
Move-Item "C:\path\to\old\repo" "C:\dev\six1five\"
```

Both scripts are idempotent: they never overwrite existing files and `-WhatIf` shows what would happen. They have **not been run** yet (authored from a Linux cloud session) — review the `-WhatIf` output first.

## 7. Migrating the Radio Skills Simulator

1. Create an empty GitHub repo `radio-skills-trainer` (private).
2. `new-project.ps1 -Name radio-skills-trainer -Group six1five`, then copy in the contents of this repo's `radio-skills-trainer/` folder (or `git subtree split`/`git filter-repo` to keep history).
3. Keep the source PRD/roadmap/validation docs in OneDrive; the repo's `docs/` holds working copies.
