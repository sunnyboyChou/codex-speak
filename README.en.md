# Codex Speak

[中文](README.md) · [Profiles](profiles) · [Installation and removal](INSTALL.md)

Chinese response preferences for Codex. Explain a race condition by following one request holding the old price and another deleting the cache. Introduce the term *after* the reader understands the sequence. For a translation, just give the word.

With Node.js 18+ and npm, run this and start a fresh Codex session.

```sh
npx --yes --package=https://codeload.github.com/sunnyboyChou/codex-speak/tar.gz/b993878174b733fc0e3e6b22f76f951628530953 codex-speak install
```

Append `--profile backend` for the author's original V1.2 rules, or `--dry-run` to preview. Replace `install` with `status`, `update` or `uninstall` to manage the marked section in `$CODEX_HOME/AGENTS.md` (default `~/.codex/AGENTS.md`). Existing files are backed up locally before changes. No telemetry. You can also copy one profile manually.

The examples are editorial illustrations. Feedback on specific sentences is welcome. Please remove personal and company data. MIT.
