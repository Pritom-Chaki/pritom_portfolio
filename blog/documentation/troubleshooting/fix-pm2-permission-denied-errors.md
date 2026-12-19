---
title: "Fix PM2 and Next.js Permission Denied (EACCES) Errors"
slug: "fix-pm2-permission-denied-errors"
description: "Find out why PM2 or Next.js reports permission denied and fix the ownership, without chmod 777 or running as root."
category: "Troubleshooting"
tags:
  - pm2
  - nextjs
  - permissions
  - troubleshooting
  - nodejs
difficulty: "Intermediate"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

A Node.js application that runs on your computer fails on the server with "permission denied" or `EACCES`. The message points at a file, but the cause is nearly always *who owns it*. This guide finds the cause and fixes it without opening access to everyone.

## What You Will Learn

- How to find the file and the user behind the error
- How to repair ownership after using `sudo`
- How to fix a command that is not executable
- How to stop the problem from returning

## Prerequisites

- An application managed by PM2: [Run Node.js Apps in Production with PM2](../nodejs/run-nodejs-apps-with-pm2.md)
- A user with sudo rights

## Required Software and Environment

- Ubuntu 24.04 LTS or 26.04 LTS
- Replace `your_user`, `example` and `/var/www/example`

## Step-by-Step Instructions

### Step 1: Read the actual error

```bash
pm2 logs example --lines 50 --nostream
```

Look for the path after `EACCES` or `Permission denied`. Typical forms:

- `sh: 1: next: Permission denied`: a command is not executable. Go to Step 4.
- `EACCES: permission denied, open '/var/www/example/.next/...'`: wrong ownership. Go to Step 3.
- `EACCES: permission denied, open '/home/your_user/.pm2/...'`: PM2's own files. Go to Step 5.
- `listen EACCES: permission denied 0.0.0.0:80`: the port. Go to Step 6.

### Step 2: Compare the users

```bash
ps -eo user,pid,cmd | grep -i [p]m2
ls -ld /var/www/example
ls -la /var/www/example | head -20
```

The first command shows who runs PM2, and the others show who owns the project. They should be the same user. If you see `root` in some places and your own name in others, you have found the cause.

### Step 3: Repair the ownership

```bash
sudo chown -R your_user:your_user /var/www/example
```

This gives the whole project to your deploy user. If Nginx reads files from it directly, the standard read permissions are enough.

### Step 4: Fix a command that is not executable

```bash
ls -lL /var/www/example/node_modules/.bin/next
```

`-L` follows the link to the real file. A healthy result has an `x` in each group:

```text
-rwxr-xr-x 1 your_user your_user 12345 Jun 12 14:00 node_modules/.bin/next
```

Without the `x`, for example `-rw-r--r--`, the file cannot be run. This happens after copying `node_modules` from Windows, extracting it from a zip file, or running `chmod -R 644`. The quick fix:

```bash
chmod +x /var/www/example/node_modules/.bin/next
```

Other packages are probably affected in the same way, so the better fix is to reinstall:

```bash
cd /var/www/example
rm -rf node_modules
npm ci
npm run build
```

**Warning:** `rm -rf` deletes without asking. Make sure you are in the project directory.

### Step 5: Repair PM2's own directory

If you ran `sudo pm2` at some point, files in `~/.pm2` may belong to root:

```bash
sudo chown -R your_user:your_user ~/.pm2
```

Then look for applications still running under root, and move them to your user:

```bash
sudo pm2 status
sudo pm2 delete example
cd /var/www/example
pm2 start npm --name "example" -- start
pm2 save
```

The application is offline for a moment between `delete` and `start`. When root's list is empty, remove its boot service with `sudo pm2 unstartup`, if one was created.

### Step 6: Do not use a privileged port

On Ubuntu, normal users cannot listen on ports below 1024. Do not solve this with `sudo`. Let the application use a port such as 3000, with Nginx in front: [Nginx Reverse Proxy for Node.js and Next.js](../nginx/nginx-reverse-proxy-for-nodejs.md).

### Step 7: Restart

```bash
pm2 restart example
pm2 status
```

## Configuration Options Explained

Two different identities are involved:

- **The PM2 user** runs the application and must read the code, run the commands in `node_modules/.bin`, and write to `.next`, the logs and uploads.
- **The web server user**, `www-data`, only needs to read files that Nginx serves itself.

Giving the whole project to `www-data`, as some guides suggest, does not help when PM2 runs as you. It usually *creates* this error.

## How to Verify the Fix

```bash
pm2 status
curl -I http://127.0.0.1:3000
find /var/www/example ! -user your_user -not -path '*/node_modules/*' | head
```

The process should be `online` with a stable restart count, and `curl` should get a response. The last command lists files that belong to someone else, and should print nothing.

## Common Errors and Troubleshooting

**It works with sudo but not without**
That confirms an ownership problem. Keep fixing the ownership rather than keeping `sudo`.

**It breaks again after each deployment**
A deployment step uses `sudo`. Remove it from `git pull`, `npm ci` and `npm run build`.

**The permissions look right, but running still fails**
The disk may be mounted with `noexec`. Check with `findmnt -T /var/www/example`.

**"EACCES" while writing uploads**
The upload directory has a different owner. See [Linux File Permissions for Web Apps: chmod and chown Explained](../vps-linux/linux-file-permissions-for-web-apps.md).

**Still failing after the repair**
PM2 may be using an old path. Run `pm2 describe example` and check `exec cwd`.

## Security Best Practices

- Never use `chmod -R 777`. It hides the cause and lets any process change your code.
- Do not run Node.js as root. A flaw in one dependency would give away the whole server.
- Do not copy `node_modules` between computers. Copy the lock file and run `npm ci`.

## Useful Related Commands

```bash
namei -l /var/www/example/.next     # permissions along the whole path
id your_user                        # the user's groups
pm2 describe example                # the user, path and log files in use
```

## Conclusion

Use one user for the files, the build and PM2, and these errors disappear. When one returns, look for the step that used `sudo`.

## Related Articles

- [Run Node.js Apps in Production with PM2](../nodejs/run-nodejs-apps-with-pm2.md)
- [Linux File Permissions for Web Apps: chmod and chown Explained](../vps-linux/linux-file-permissions-for-web-apps.md)
- [Deploy a Next.js App on an Ubuntu VPS](../nodejs/deploy-nextjs-on-ubuntu-vps.md)
