# Quartz Pinned Explorer

[![CI](https://github.com/riberoc/quartz-pinned-explorer/actions/workflows/ci.yml/badge.svg)](https://github.com/riberoc/quartz-pinned-explorer/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A Quartz v5 component plugin that replaces the left-hand Explorer with two sections: **Pinned** notes (tagged `publish/pinned`) and **Recent** notes, both sorted most recently edited first.

## Features

- Separates notes tagged `publish/pinned` into a dedicated **Pinned** section at the top of the sidebar.
- Sorts both **Pinned** and **Recent** notes by modified date (newest first), with alphabetical tiebreaking.
- Hides the **Pinned** header and divider automatically when no notes carry the pinned tag.
- Renders directly from Quartz build-time `allFiles` metadata without relying on `contentIndex.json`.
- Supports desktop collapse, mobile slide-out navigation, scroll restoration, and SPA active-link updates.
- Ships as a small TypeScript/Preact package with generated declarations.

## Install

From a Quartz v5 site, install the plugin directly from GitHub:

```bash
npx quartz plugin add github:riberoc/quartz-pinned-explorer
```

Then configure `quartz.config.yaml` (and disable the default `explorer` plugin so it does not appear twice):

```yaml
plugins:
  - source: github:quartz-community/explorer
    enabled: false
  - source: github:riberoc/quartz-pinned-explorer
    enabled: true
    options:
      title: Explorer
      pinnedTag: publish/pinned
      pinnedTitle: Pinned
      recentTitle: Recent
    layout:
      position: left
      priority: 50
```

## Frontmatter

Tag any note with `publish/pinned` (or your configured `pinnedTag`) to pin it:

```yaml
---
tags:
  - publish/pinned
---
```

Make sure `created-modified-date` is enabled so `dates.modified` is populated for sorting.

## Options

| Option        | Default            | Description                               |
| ------------- | ------------------ | ----------------------------------------- |
| `title`       | `'Explorer'`       | Heading displayed at the top of the list. |
| `pinnedTag`   | `'publish/pinned'` | Tag used to mark notes as pinned.         |
| `pinnedTitle` | `'Pinned'`         | Section label shown above pinned notes.   |
| `recentTitle` | `'Recent'`         | Section label shown above recent notes.   |

## Compatibility

| Package | Supported version |
| ------- | ----------------- |
| Quartz  | v5                |
| Node.js | 22+               |
| Preact  | 10+               |

## Development

```bash
npm install
npm run typecheck
npm run format
npm run build
```

The generated `dist/` directory is included in the package and regenerated before publishing.
