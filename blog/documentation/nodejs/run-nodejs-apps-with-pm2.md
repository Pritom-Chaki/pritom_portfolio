---
title: "Run Node.js Apps in Production with PM2"
slug: "run-nodejs-apps-with-pm2"
description: "Keep Node.js apps running with PM2: start npm scripts, set ports correctly, survive reboots, and manage logs."
category: "Node.js"
tags:
  - pm2
  - nodejs
  - process-manager
  - vps
  - deployment
difficulty: "Intermediate"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Start a Node.js application with `npm start` over SSH, and it stops as soon as you close the terminal. PM2 keeps it running in the background, restarts it after a crash, collects its logs and brings it back after a reboot.

## What You Will Learn

- How to start npm scripts and plain files with PM2
- How to set the port correctly, and why some common commands fail
- How to make applications start after a reboot
- How to read and rotate logs

## Prerequisites

- Node.js installed: [How to Install Node.js and npm on Ubuntu](./install-nodejs-on-ubuntu.md) or [Manage Multiple Node.js Versions with NVM](./install-nvm-nodejs-version-manager.md)
- An application that already runs with `npm start`

## Required Software and Environment

- Ubuntu 24.04 LTS or 26.04 LTS
- PM2, installed in Step 1
- Replace `frontend`, the ports and `/var/www/example` with your own values

## Step-by-Step Instructions

### Step 1: Install PM2

```bash
sudo npm install -g pm2
pm2 --version
```

`-g` installs it for the whole system. With NVM, leave out `sudo`.

### Step 2: Decide which user runs PM2

**Use your normal user, without `sudo`, every time.** PM2 keeps a separate process list for each user. Processes started with `sudo pm2` belong to root and do not appear in your own `pm2 status`, a regular source of confusion. They also run your application with full control of the server.

### Step 3: Start the application

```bash
cd /var/www/example
pm2 start npm --name "frontend" -- start
```

- `pm2 start npm` runs the program `npm`.
- `--name` gives the process a readable name.
- `--` ends PM2's options. Everything after it goes to npm, so this runs `npm start`.

To run a file directly:

```bash
pm2 start server.js --name "api"
```

### Step 4: Set the port

If the application reads the `PORT` variable, as Next.js and most Express applications do:

```bash
PORT=3001 pm2 start npm --name "frontend" -- start
```

If it accepts a command-line option instead, you need a **second** `--`:

```bash
pm2 start npm --name "frontend" -- start -- --port=3001
```

The first `--` separates PM2 from npm, and the second separates npm from your application. Two variations that do not work:

- `pm2 start npm --name "frontend" -- start --port 3001` has only one separator, so npm keeps `--port` for itself.
- `PORT=3001 sudo pm2 start ...` loses the variable, because `sudo` clears most of the environment.

### Step 5: Start automatically after a reboot

```bash
pm2 startup
```

This does not finish the job. It **prints** a command beginning with `sudo env PATH=...`. Copy that line and run it. Then save the current list:

```bash
pm2 save
```

Run `pm2 save` again whenever you add or remove an application. If processes are missing after a reboot, `pm2 resurrect` restores the saved list.

### Step 6: Everyday control

```bash
pm2 status
pm2 logs frontend
pm2 restart frontend
pm2 stop frontend
pm2 delete frontend
```

- `logs` shows live output. Press Ctrl+C to leave; the application keeps running.
- `stop` keeps the process in the list, while `delete` removes it. Neither touches your files.

You can use the number from `pm2 status` instead of the name, but names are safer, because numbers change when processes are recreated.

## Configuration Options Explained

For anything beyond a quick start, keep the settings in a file. Create `ecosystem.config.js` in the project:

```javascript
module.exports = {
  apps: [
    {
      name: "frontend",
      cwd: "/var/www/example",
      script: "npm",
      args: "start",
      env: {
        NODE_ENV: "production",
        PORT: 3001,
      },
      max_memory_restart: "500M",
    },
  ],
};
```

```bash
pm2 start ecosystem.config.js
```

- `cwd` is the directory to run in, so the command works from anywhere.
- `env` sets environment variables. Do not put secrets here if the file is in Git.
- `max_memory_restart` restarts the process above this memory use. It is a safety net, not a fix for a memory leak.

If `package.json` contains `"type": "module"`, name the file `ecosystem.config.cjs`.

## How to Verify the Setup

```bash
pm2 status
curl -I http://127.0.0.1:3001
systemctl status pm2-$USER --no-pager
```

The process should be `online`, with a restart count that is not climbing. `curl` should get a response, and the systemd service should exist. The real test is to reboot at a quiet moment and check `pm2 status` again.

## Common Errors and Troubleshooting

**Status "errored", or the restart count keeps rising**
The application crashes on start. Read `pm2 logs frontend --lines 100`.

**"EADDRINUSE: address already in use"**
Another process has the port, often a copy under root. Check `sudo ss -tlnp | grep 3001` and `sudo pm2 status`.

**"Could not find a production build" from Next.js**
Run `npm run build` before starting.

**Changed environment variables have no effect**
PM2 remembers the old ones. Run `pm2 restart frontend --update-env`, or restart using the ecosystem file.

**"permission denied" when starting**
See [Fix PM2 and Next.js Permission Denied (EACCES) Errors](../troubleshooting/fix-pm2-permission-denied-errors.md).

## Security Best Practices

- Do not run applications as root. Nginx handles ports 80 and 443, so the application never needs them.
- Keep secrets in an `.env` file that is not in Git.
- Limit log growth, because a busy log can fill the disk:

```bash
pm2 install pm2-logrotate
```

## Useful Related Commands

```bash
pm2 describe frontend   # full details, including paths
pm2 monit               # live CPU and memory
pm2 flush               # empty the log files
pm2 unstartup           # remove the boot service
pm2 update              # reload the PM2 daemon after an upgrade
```

After changing the Node.js version, run `pm2 unstartup` and repeat Step 5, because the boot service stores the path to Node.js.

## Conclusion

Run PM2 as one normal user, name your processes, and run both `pm2 startup` and `pm2 save`. Then your application survives crashes, disconnects and reboots.

## Related Articles

- [Deploy a Next.js App on an Ubuntu VPS](./deploy-nextjs-on-ubuntu-vps.md)
- [Nginx Reverse Proxy for Node.js and Next.js](../nginx/nginx-reverse-proxy-for-nodejs.md)
- [Fix PM2 and Next.js Permission Denied (EACCES) Errors](../troubleshooting/fix-pm2-permission-denied-errors.md)
