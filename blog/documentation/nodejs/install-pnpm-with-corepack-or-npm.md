---
title: "Install pnpm: Corepack or npm, and Which to Use"
slug: "install-pnpm-with-corepack-or-npm"
description: "Corepack no longer ships with Node.js 25 and newer. Learn the right way to install pnpm for your version and pin it per project."
category: "Node.js"
tags:
  - pnpm
  - corepack
  - nodejs
  - package-manager
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

pnpm is a fast alternative to npm that stores each package version only once on disk. For years the standard way to get it was Corepack, a tool bundled with Node.js. That changed with Node.js 25, so the right method now depends on your version.

## What You Will Learn

- Which installation method fits your Node.js version
- How `packageManager` fixes the pnpm version per project
- The everyday pnpm commands
- How to handle blocked build scripts

## Prerequisites

- Node.js installed: [How to Install Node.js and npm on Ubuntu](./install-nodejs-on-ubuntu.md) or [Manage Multiple Node.js Versions with NVM](./install-nvm-nodejs-version-manager.md)
- A project with a `package.json`

## Required Software and Environment

- Node.js 18 or newer for the npm method. pnpm 12 is the current major version in December 2026
- Corepack is included with Node.js 14.19 up to, **but not including**, 25.0

Check your version with `node -v`.

## Step-by-Step Instructions

### Step 1: Choose a method

**Option A: Node.js 24 or older, using Corepack**

```bash
sudo corepack enable
```

This creates the `pnpm` and `yarn` commands next to `node`. `sudo` is needed with a system-wide Node.js. With NVM, leave it out.

**Option B: any supported Node.js version, using npm**

```bash
sudo npm install -g pnpm@latest
```

This is the simplest choice on Node.js 26. Again, leave out `sudo` with NVM.

If you prefer Corepack on Node.js 25 or newer, install it yourself:

```bash
sudo npm install -g corepack
sudo corepack enable
```

### Step 2: Check the version

```bash
pnpm --version
```

With Corepack, run this **inside the project directory**. Corepack reads the project's required version and may ask to download it.

### Step 3: Install dependencies

```bash
pnpm install
```

On a server or in CI, use:

```bash
pnpm install --frozen-lockfile
```

This fails if `pnpm-lock.yaml` does not match `package.json`, instead of quietly changing versions.

### Step 4: Approve build scripts when needed

Recent pnpm versions do not run install scripts from dependencies unless you allow them. If pnpm reports ignored build scripts, review the list and choose:

```bash
pnpm approve-builds
```

Approve only packages you recognise and that really need it, such as image or database libraries with native code. Commit the resulting change.

## Configuration Options Explained

The `packageManager` field in `package.json` records the exact version:

```json
{
  "packageManager": "pnpm@12.0.0"
}
```

Replace `12.0.0` with the version your project uses. When the field is present, Corepack switches to that version automatically, so everyone on the team gets the same result.

## How to Verify the Installation

```bash
which pnpm
pnpm --version
pnpm list --depth=0
```

The version should match `packageManager`, and `pnpm list` should show your direct dependencies.

## Common Errors and Troubleshooting

**"corepack: command not found"**
You have Node.js 25 or newer, which no longer includes it. Use Option B.

**"EACCES: permission denied" from corepack enable**
Node.js is installed system-wide. Add `sudo`.

**npm reports that the pnpm file already exists**
Corepack has already created that command. Run `sudo corepack disable pnpm` first, then install with npm.

**"ERR_PNPM_OUTDATED_LOCKFILE"**
`package.json` changed without the lock file. Run `pnpm install` on your development machine and commit `pnpm-lock.yaml`.

**"Cannot find module" for a package that worked with npm**
pnpm does not let code import packages it has not declared. Add the missing one with `pnpm add package-name`.

## Security Best Practices

- Commit `pnpm-lock.yaml`, and use `--frozen-lockfile` in production.
- Do not approve every build script. Blocking them protects against malicious packages.
- Use one package manager per project, and delete the other lock files.

## Useful Related Commands

```bash
pnpm add axios          # add a dependency
pnpm add -D typescript  # add a development dependency
pnpm remove axios       # remove one
pnpm run build          # run a script
pnpm outdated           # list newer versions
pnpm store prune        # free disk space used by old packages
```

## Conclusion

On Node.js 24 and older, `corepack enable` is enough. On newer versions, install pnpm with npm. In both cases, commit the lock file and the `packageManager` field so that every machine behaves the same.

## Related Articles

- [How to Install Node.js and npm on Ubuntu](./install-nodejs-on-ubuntu.md)
- [Manage Multiple Node.js Versions with NVM](./install-nvm-nodejs-version-manager.md)
- [Deploy a Next.js App on an Ubuntu VPS](./deploy-nextjs-on-ubuntu-vps.md)
