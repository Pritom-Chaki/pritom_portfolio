---
title: "SSH Keys, Custom Ports and Hardening on Ubuntu"
slug: "ssh-login-and-hardening"
description: "Connect to a server with SSH keys, custom ports and saved profiles, then disable password and root logins safely."
category: "VPS & Linux"
tags:
  - ssh
  - ubuntu
  - security
  - linux
  - vps
difficulty: "Intermediate"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

SSH is how you administer a Linux server, which also makes it the service attackers try first. This guide covers connecting with a password, a key file or a custom port, and then securing the server so that only your keys can log in.

## What You Will Learn

- How to connect with a custom port or a private key file
- How to create an SSH key and install it on a server
- How to save connection details so you can type `ssh myserver`
- How to turn off password and root logins safely

## Prerequisites

- A server you can already log in to
- A normal user with sudo rights, as created in [Initial Ubuntu VPS Setup: User, Updates and Firewall](./initial-ubuntu-vps-setup.md)
- Access to your provider's web console as a fallback

## Required Software and Environment

- Server: Ubuntu 24.04 LTS or 26.04 LTS with OpenSSH
- Client: Windows 10 or later, macOS or Linux. All include `ssh` and `ssh-keygen`

Replace `your_user`, `your_server_ip` and `myserver` with your own values.

## Step-by-Step Instructions

### Step 1: Know the basic connection forms

```bash
ssh your_user@your_server_ip
ssh -p 2222 your_user@your_server_ip
ssh -i ~/.ssh/server-key.pem your_user@your_server_ip
```

- The first form uses the default port, 22.
- `-p 2222` connects to another port. Many shared hosting providers use one.
- `-i` selects a private key file. Cloud providers such as AWS give you a `.pem` file to use this way.

### Step 2: Create a key on your own computer

```bash
ssh-keygen -t ed25519 -C "laptop"
```

- `-t ed25519` selects a modern, short and fast key type.
- `-C` adds a comment so you can recognise the key later.

Accept the default location and set a passphrase. You get two files: `id_ed25519` is the **private** key and never leaves your computer, and `id_ed25519.pub` is the **public** key, which is safe to copy to servers.

If the command says the file already exists, you already have a key. Use it, or choose another filename. Overwriting it destroys the old one.

### Step 3: Copy the public key to the server

On macOS, Linux or Git Bash:

```bash
ssh-copy-id your_user@your_server_ip
```

On Windows PowerShell, which has no `ssh-copy-id`:

```powershell
Get-Content $env:USERPROFILE\.ssh\id_ed25519.pub | ssh your_user@your_server_ip "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
```

Both add your public key to `~/.ssh/authorized_keys` on the server.

### Step 4: Confirm the key works

```bash
ssh -o PasswordAuthentication=no your_user@your_server_ip
```

This refuses to fall back to a password, so if you get in, the key works. Being asked for your key's *passphrase* is fine. **Do not continue until this succeeds.**

### Step 5: Disable password and root login

On the server, create a small configuration file instead of editing the main one:

```bash
sudo nano /etc/ssh/sshd_config.d/00-hardening.conf
```

```text
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
PubkeyAuthentication yes
```

Check the syntax, then apply it:

```bash
sudo sshd -t
sudo systemctl reload ssh
```

`sshd -t` prints nothing when the configuration is valid. `reload` applies the change without dropping existing sessions.

**Warning:** keep your current session open and test a new login from a second terminal. If the new login fails, you can still undo the change in the first one.

### Step 6: Save the connection

On your own computer, edit `~/.ssh/config` (on Windows, `C:\Users\you\.ssh\config`):

```text
Host myserver
    HostName your_server_ip
    User your_user
    Port 22
    IdentityFile ~/.ssh/id_ed25519
```

Now `ssh myserver` is enough. `scp` and `rsync` understand the same name.

## Configuration Options Explained

- `PasswordAuthentication no` rejects password logins, which ends password-guessing attacks.
- `KbdInteractiveAuthentication no` closes a second path that can also ask for a password.
- `PermitRootLogin no` blocks direct root login. You log in as yourself and use `sudo`.
- **Why the file is named `00-`:** for most settings, SSH uses the **first** value it reads, and files in this directory are read in alphabetical order. Cloud images often ship `50-cloud-init.conf` with `PasswordAuthentication yes`, which would win over a file named `99-`.

## How to Verify the Configuration

```bash
sudo sshd -T | grep -Ei 'passwordauthentication|permitrootlogin|kbdinteractive'
```

`sshd -T` prints the settings actually in effect. All three should say `no`. Then try a password login from your computer:

```bash
ssh -o PubkeyAuthentication=no your_user@your_server_ip
```

It should fail with `Permission denied (publickey)`.

## Common Errors and Troubleshooting

**"Permission denied (publickey)"**
The server did not accept your key. Run `ssh -v your_user@your_server_ip` to see which keys are offered. Check the username, and check that `~/.ssh` is mode 700 and `authorized_keys` is mode 600 on the server.

**"UNPROTECTED PRIVATE KEY FILE"**
Other users on your computer can read the key, so SSH ignores it. On macOS or Linux, run `chmod 600 server-key.pem`. In Windows PowerShell:

```powershell
icacls .\server-key.pem /inheritance:r /grant:r "$($env:USERNAME):R"
```

**"Connection refused"**
The server answered, but nothing is listening on that port. Check the port number.

**"Connection timed out"**
Usually a firewall or the wrong IP address. Check UFW and your provider's own firewall or security group.

## Security Best Practices

- Protect private keys with a passphrase, and never email them or commit them to Git.
- Use a separate key per device, so you can remove one lost laptop without affecting the rest.
- Never store server passwords in plain text notes or a repository. Use a password manager.
- Review `~/.ssh/authorized_keys` regularly and remove keys you no longer recognise.

## Useful Related Commands

```bash
ssh-keygen -lf ~/.ssh/id_ed25519.pub        # show a key's fingerprint
ssh-keygen -R your_server_ip                # forget an old server fingerprint
ssh -L 8080:127.0.0.1:80 myserver           # tunnel a server port to your computer
sudo journalctl -u ssh --since "1 hour ago" # recent SSH log entries
```

## Conclusion

Your server now accepts only the keys you have installed, and connecting is a single short command. The same keys work for copying files and deploying code.

## Related Articles

- [Initial Ubuntu VPS Setup: User, Updates and Firewall](./initial-ubuntu-vps-setup.md)
- [Transfer Files to and from a VPS with SCP and Rsync](./transfer-files-with-scp-and-rsync.md)
- [Deploy from GitHub to a VPS with Deploy Keys](../deployment-devops/deploy-from-github-to-vps.md)
