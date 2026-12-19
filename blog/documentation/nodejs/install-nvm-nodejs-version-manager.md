---
title: "Manage Multiple Node.js Versions with NVM"
slug: "install-nvm-nodejs-version-manager"
description: "Install NVM, switch between Node.js versions, pin one per project with .nvmrc, and avoid the usual sudo and PM2 problems."
category: "Node.js"
tags:
  - nvm
  - nodejs
  - linux
  - development
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

NVM (Node Version Manager) installs several Node.js versions side by side and switches between them with one command. It works per user and needs no `sudo`, which makes it ideal for development machines and for servers with mixed projects.

## What You Will Learn

- How to install NVM
- How to install, switch and remove Node.js versions
- How to fix a version per project with `.nvmrc`
- Why `sudo node` fails with NVM, and what to do

## Prerequisites

- A Linux or macOS machine, or WSL on Windows
- A normal user account. Do **not** install NVM with `sudo`

## Required Software and Environment

- Ubuntu 24.04 LTS or 26.04 LTS with Bash or Zsh
- `curl`
- NVM 0.42.0, the version in the project's README in December 2026. Check the README for a newer one

This NVM does not run natively on Windows. There, `nvm-windows` is a separate project with similar commands.

## Step-by-Step Instructions

### Step 1: Install NVM

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.42.0/install.sh | bash
```

`-o-` sends the script to standard output, and `| bash` runs it as your user. It downloads NVM to `~/.nvm` and adds loading lines to your shell's startup file. To read the script first, open the same address in a browser.

### Step 2: Load NVM

Open a new terminal, or run:

```bash
source ~/.bashrc
```

For Zsh, use `source ~/.zshrc`.

### Step 3: Install Node.js

```bash
nvm install --lts
```

This installs the newest LTS release. For a particular major version:

```bash
nvm install 24
```

### Step 4: Switch versions

```bash
nvm use 24
nvm ls
```

`nvm use` changes the version in the **current terminal only**. `nvm ls` lists the installed versions and marks the active one.

To choose the version that new terminals start with:

```bash
nvm alias default 24
```

### Step 5: Fix the version for a project

In the project directory:

```bash
echo "24" > .nvmrc
nvm install
```

With no version given, `nvm install` and `nvm use` read `.nvmrc`. Commit the file so the whole team uses the same version.

## Configuration Options Explained

The installer adds lines like these to `~/.bashrc`:

```bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
```

NVM is a shell function, not a program, so it exists only in shells that load this file. Cron jobs, systemd services and `sudo` do not. Give them the full path instead:

```bash
nvm which 24
```

It prints something like `/home/your_user/.nvm/versions/node/v24.x.x/bin/node`.

## How to Verify the Installation

```bash
command -v nvm
node -v
npm -v
which node
```

`command -v nvm` should print `nvm`. `which nvm` finds nothing, because NVM is a function. `which node` should show a path inside `~/.nvm`.

## Common Errors and Troubleshooting

**"nvm: command not found"**
The startup file was not loaded. Open a new terminal. If that does not help, check that the lines above are in `~/.bashrc` or `~/.zshrc`.

**"sudo: node: command not found"**
`sudo` uses a different `PATH`. Run Node.js and PM2 as your normal user instead of through `sudo`.

**Global packages vanish after switching version**
Each version has its own global packages. Copy them when installing a new one:

```bash
nvm install 26 --reinstall-packages-from=24
```

**PM2 still uses the old version**
PM2 keeps running with the version that started it. Run `pm2 update`, then recreate the startup script with `pm2 unstartup` and `pm2 startup`. See [Run Node.js Apps in Production with PM2](./run-nodejs-apps-with-pm2.md).

**NVM complains about the npm prefix setting**
Remove it with `npm config delete prefix`.

## Security Best Practices

- Keep NVM itself up to date by running the latest installer again. Security fixes are released from time to time.
- Remove versions that no longer receive updates.
- Never run the installer with `sudo`. It would install into root's home directory and run a downloaded script with full rights.

## Useful Related Commands

```bash
nvm ls-remote --lts     # LTS versions available to install
nvm uninstall 20        # remove a version
nvm current             # the active version
nvm exec 24 npm test    # run one command with a given version
```

## Conclusion

With NVM, changing Node.js version takes seconds, and `.nvmrc` documents what each project needs. For a server with one application, a system-wide install is simpler: [How to Install Node.js and npm on Ubuntu](./install-nodejs-on-ubuntu.md).

## Related Articles

- [How to Install Node.js and npm on Ubuntu](./install-nodejs-on-ubuntu.md)
- [Install pnpm: Corepack or npm, and Which to Use](./install-pnpm-with-corepack-or-npm.md)
- [Run Node.js Apps in Production with PM2](./run-nodejs-apps-with-pm2.md)
