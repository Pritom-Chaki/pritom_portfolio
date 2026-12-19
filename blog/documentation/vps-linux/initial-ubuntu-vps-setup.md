---
title: "Initial Ubuntu VPS Setup: User, Updates and Firewall"
slug: "initial-ubuntu-vps-setup"
description: "Set up a new Ubuntu VPS step by step: first login, system updates, a sudo user, and a UFW firewall that does not lock you out."
category: "VPS & Linux"
tags:
  - ubuntu
  - vps
  - linux
  - ufw
  - server-administration
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

A new VPS usually arrives with one account, `root`, and no firewall. This guide takes it from that state to a sensible baseline: an updated system, a normal user with `sudo` rights, and a firewall that only lets in what you allow.

The order of the steps matters. Enabling the firewall before allowing SSH is the classic way to lock yourself out of your own server.

## What You Will Learn

- How to log in to a new server for the first time
- How to update Ubuntu and tell when a reboot is needed
- How to create a user and give it administrator rights
- How to enable the UFW firewall without losing your SSH connection

## Prerequisites

- A VPS running Ubuntu, with its IP address and root password (or SSH key) from your provider
- A terminal on your own computer. Windows Terminal, macOS Terminal and any Linux shell all include the `ssh` command
- Access to your provider's web console, as a fallback if SSH stops working

## Required Software and Environment

- Ubuntu 24.04 LTS or 26.04 LTS
- Root access for the first steps
- `ufw` and `openssh-server`, both normally preinstalled on Ubuntu server images

Placeholders used below: replace `your_server_ip` with the server's address and `your_user` with the username you want.

## Step-by-Step Instructions

### Step 1: Log in as root

```bash
ssh root@your_server_ip
```

The first connection shows the server's key fingerprint and asks whether to continue. Type `yes`, then enter the password. Nothing appears on screen while you type it. That is normal.

Some cloud providers disable root login and give you a user such as `ubuntu` with a key file instead. In that case, see [SSH Keys, Custom Ports and Hardening on Ubuntu](./ssh-login-and-hardening.md) for the `-i` option, and put `sudo` in front of the commands in this guide.

### Step 2: Update the system

```bash
apt update && apt upgrade -y
```

- `apt update` refreshes the list of available packages. It installs nothing.
- `apt upgrade` installs newer versions of the packages you already have.
- `&&` runs the second command only if the first succeeded.
- `-y` answers yes to the confirmation prompt.

Kernel updates only take effect after a reboot. Check whether one is needed:

```bash
[ -f /var/run/reboot-required ] && echo "Reboot needed" || echo "No reboot needed"
```

If it is, run `reboot`, wait a minute, and log in again. The server is offline while it restarts.

### Step 3: Create a normal user

```bash
adduser your_user
```

`adduser` creates the account, a home directory at `/home/your_user`, and asks for a password. The full name and phone prompts are optional, so press Enter to skip them.

### Step 4: Give the user sudo rights

```bash
usermod -aG sudo your_user
```

- `-G sudo` names the group to add the user to.
- `-a` means append. Without it, `-G` **replaces** the user's other supplementary groups.

Members of the `sudo` group can run administrator commands by putting `sudo` in front of them.

### Step 5: Allow SSH, then enable the firewall

```bash
ufw allow OpenSSH
ufw enable
```

**Warning:** run these in this order. If the firewall is enabled without an SSH rule, new SSH connections are blocked and you will need your provider's web console to get back in.

The `OpenSSH` profile opens port 22. If your server uses a different SSH port, allow that one instead, for example `ufw allow 2222/tcp`.

`ufw enable` warns that it may disrupt existing SSH connections. Type `y` to continue. The firewall then also starts on every boot.

### Step 6: Test the new user before you leave

Keep the root session open. In a **second** terminal:

```bash
ssh your_user@your_server_ip
sudo whoami
```

`sudo whoami` should print `root` after you enter your user's password. Once that works, close the root session and use the new account from now on.

## Configuration Options Explained

UFW starts with two default policies:

- **Incoming: deny.** Nothing can connect unless a rule allows it.
- **Outgoing: allow.** The server itself can still reach the internet for updates.

You add a rule for each service you expose. A web server, for example, needs ports 80 and 443, which [How to Install Nginx on an Ubuntu VPS](../nginx/install-nginx-on-ubuntu-vps.md) covers. Databases normally need no rule at all, because the application on the same server reaches them over localhost.

## How to Verify the Setup

```bash
sudo ufw status verbose
groups your_user
lsb_release -a
```

- `ufw status verbose` should report `Status: active` and list `OpenSSH` (or your port) as `ALLOW IN`.
- `groups` should include `sudo`.
- `lsb_release -a` shows the Ubuntu version, which you will need when following other guides.

## Common Errors and Troubleshooting

**"your_user is not in the sudoers file"**
The group change is missing, or the session started before it was made. Run the `usermod` command as root, then log out and back in.

**SSH times out after enabling UFW**
The SSH port is not allowed. Open your provider's web console, log in, and run `ufw allow OpenSSH`.

**"Could not get lock /var/lib/dpkg/lock-frontend"**
Another package operation is running, often Ubuntu's automatic updates on a fresh server. Wait a few minutes and try again. Do not delete the lock file.

**"REMOTE HOST IDENTIFICATION HAS CHANGED"**
This is expected if you have just reinstalled the server. Remove the old fingerprint with `ssh-keygen -R your_server_ip`. If you did not reinstall it, find out why the key changed before connecting.

## Security Best Practices

- Use a different, long password for every server and account. A reused password turns one leak into many.
- Move to SSH keys and turn off password logins as soon as possible: [SSH Keys, Custom Ports and Hardening on Ubuntu](./ssh-login-and-hardening.md).
- Do daily work as your normal user, not as root.
- Open only the ports you need, and review them from time to time with `sudo ufw status numbered`.
- Keep installing updates. `sudo apt update && sudo apt upgrade` is a good habit at least every few weeks.

## Useful Related Commands

```bash
sudo ufw status numbered      # list rules with numbers
sudo ufw delete 3             # delete rule number 3
sudo ufw app list             # show available application profiles
sudo passwd your_user         # change a user's password
sudo deluser your_user sudo   # remove a user from the sudo group
```

## Conclusion

The server is now up to date, has a normal administrator account, and refuses connections you have not allowed. The next step is to replace password logins with SSH keys.

## Related Articles

- [SSH Keys, Custom Ports and Hardening on Ubuntu](./ssh-login-and-hardening.md)
- [How to Install Nginx on an Ubuntu VPS](../nginx/install-nginx-on-ubuntu-vps.md)
- [Linux File Permissions for Web Apps: chmod and chown Explained](./linux-file-permissions-for-web-apps.md)
