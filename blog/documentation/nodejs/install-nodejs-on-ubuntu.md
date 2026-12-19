---
title: "How to Install Node.js and npm on Ubuntu"
slug: "install-nodejs-on-ubuntu"
description: "Install a current Node.js LTS release on Ubuntu with NodeSource, check it, and switch major versions later."
category: "Node.js"
tags:
  - nodejs
  - npm
  - ubuntu
  - nodesource
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Ubuntu's own repository has Node.js, but often an older version than your project needs. This guide installs a current release from NodeSource, a widely used package source, so that `apt` manages it like any other software.

## What You Will Learn

- Which Node.js version to choose
- How to install Node.js and npm from NodeSource
- How to switch to another major version later
- When to use NVM instead

## Prerequisites

- An Ubuntu server with a sudo user: [Initial Ubuntu VPS Setup: User, Updates and Firewall](../vps-linux/initial-ubuntu-vps-setup.md)
- The Node.js version your project requires. Look for `engines` in its `package.json`

## Required Software and Environment

- Ubuntu 24.04 LTS. NodeSource's documentation lists this version. At the time of writing it does not mention 26.04, so check that the result in Step 3 comes from NodeSource if you use that release
- An internet connection and sudo rights

**Choosing a version (December 2026):** Node.js 26 is the active LTS line. Node.js 24 is also LTS and still receives maintenance updates. Use 26 for new projects, and 24 if your project or its dependencies need it. Avoid odd-numbered releases such as 25 on a server, because they never became LTS.

## Step-by-Step Instructions

### Step 1: Install the helper packages

```bash
sudo apt update
sudo apt install curl build-essential -y
```

- `curl` downloads the setup script.
- `build-essential` provides compilers. Some npm packages compile native code during installation and fail without them.

### Step 2: Add the NodeSource repository

```bash
curl -fsSL https://deb.nodesource.com/setup_24.x -o nodesource_setup.sh
less nodesource_setup.sh
sudo -E bash nodesource_setup.sh
```

For Node.js 26, use `setup_26.x` in the address.

- `-f` makes curl fail on server errors, so an error page is never saved as a script.
- `-sS` hides the progress bar but shows errors, and `-L` follows redirects.
- `less` lets you read the script before running it as root. Press `q` to leave.
- `sudo -E` keeps environment variables such as proxy settings.

You will often see this written as one line that pipes curl straight into `sudo bash`. It does the same thing, without the chance to look first.

### Step 3: Install Node.js

```bash
apt policy nodejs
sudo apt install nodejs -y
```

`apt policy` shows which version will be installed and from where. The candidate should come from `deb.nodesource.com`. The package includes npm, so do **not** install Ubuntu's separate `npm` package.

## Configuration Options Explained

NodeSource installs one version for the whole server, available to every user and to system services. This suits a production server running applications on the same version.

[Manage Multiple Node.js Versions with NVM](./install-nvm-nodejs-version-manager.md) installs Node.js per user, and can switch between versions. That suits development machines, or servers whose projects need different versions. Pick one method per machine, because having both makes it hard to tell which `node` is running.

## How to Verify the Installation

```bash
node -v
npm -v
which node
```

You should see a version such as `v24.x.x`, an npm version, and `/usr/bin/node`. Then run some code:

```bash
node -e "console.log('Node.js works on', process.platform)"
```

## Common Errors and Troubleshooting

**The wrong version is installed**
Ubuntu's package was chosen. Run `apt policy nodejs`, confirm that the NodeSource step finished without errors, then run `sudo apt update` and install again.

**"npm: command not found"**
You have Ubuntu's `nodejs` package, which comes without npm. Remove it with `sudo apt remove nodejs` and repeat from Step 2.

**"EACCES: permission denied" during a global npm install**
The global directory belongs to root. Use `sudo npm install -g` for trusted tools, or use NVM. Do not change the ownership of `/usr`.

**"Unsupported engine" warnings**
A package expects a different Node.js version. Compare `node -v` with the project's `engines` field.

## Security Best Practices

- Stay on an LTS release that still gets updates. `sudo apt upgrade` installs the patches.
- Do not run `npm install` as root inside projects. Packages can run install scripts, which would then have full control of the server.
- Use `npm ci` on servers. It installs exactly what the lock file says.
- Run `npm audit` from time to time.

## Useful Related Commands

To switch to another major version, run the new setup script and install again:

```bash
curl -fsSL https://deb.nodesource.com/setup_26.x -o nodesource_setup.sh
sudo -E bash nodesource_setup.sh
sudo apt install nodejs -y
```

Afterwards, reinstall each project's `node_modules` and restart its process, since native modules are built for one specific version.

```bash
npm ls -g --depth=0     # globally installed packages
sudo apt remove nodejs  # uninstall Node.js
```

## Conclusion

Node.js is installed from a repository that keeps it patched through normal system updates. The next step is a process manager, so that your application survives crashes and reboots.

## Related Articles

- [Manage Multiple Node.js Versions with NVM](./install-nvm-nodejs-version-manager.md)
- [Run Node.js Apps in Production with PM2](./run-nodejs-apps-with-pm2.md)
- [Deploy a Next.js App on an Ubuntu VPS](./deploy-nextjs-on-ubuntu-vps.md)
