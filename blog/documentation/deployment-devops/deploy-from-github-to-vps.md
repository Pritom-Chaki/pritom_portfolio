---
title: "Deploy from GitHub to a VPS with Deploy Keys"
slug: "deploy-from-github-to-vps"
description: "Deploy code from GitHub to your server with a read-only deploy key, without personal access tokens in commands or files."
category: "Deployment & DevOps"
tags:
  - git
  - github
  - deployment
  - ssh
  - vps
difficulty: "Intermediate"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Pulling code from GitHub is a simple and reliable way to deploy. The part that often goes wrong is authentication: personal access tokens end up pasted into commands, notes and configuration files. This guide uses a deploy key instead, which gives one server read-only access to one repository.

## What You Will Learn

- How to install Git and create a deploy key
- How to clone and update a project
- What the "dubious ownership" error means
- How to write a simple deployment script

## Prerequisites

- An Ubuntu server with a sudo user: [Initial Ubuntu VPS Setup: User, Updates and Firewall](../vps-linux/initial-ubuntu-vps-setup.md)
- A GitHub repository where you are an administrator

## Required Software and Environment

- Ubuntu 24.04 LTS or 26.04 LTS
- Git
- Replace `your_account`, `your_repo`, `your_user` and `/var/www/example`

## Step-by-Step Instructions

### Step 1: Install Git

```bash
sudo apt update
sudo apt install git -y
git --version
```

### Step 2: Create a key on the server

```bash
ssh-keygen -t ed25519 -f ~/.ssh/example_deploy -C "example-vps" -N ""
cat ~/.ssh/example_deploy.pub
```

- `-f` sets the file name, so it does not replace another key.
- `-N ""` sets no passphrase, so deployments can run unattended.

Copy the line that `cat` prints. It is the public half.

### Step 3: Add it to GitHub

In the repository, open **Settings**, then **Deploy keys**, then **Add deploy key**. Enter a title, paste the key, and leave **Allow write access** unchecked. The server only needs to read.

A deploy key works for one repository only. For another, create another key.

### Step 4: Tell SSH when to use it

```bash
nano ~/.ssh/config
chmod 600 ~/.ssh/config
```

```text
Host github-example
    HostName github.com
    User git
    IdentityFile ~/.ssh/example_deploy
    IdentitiesOnly yes
```

`github-example` is a nickname for GitHub with this key. Test it:

```bash
ssh -T github-example
```

On the first connection, compare the fingerprint with the one in GitHub's documentation. The reply should say that you have successfully authenticated, and that GitHub does not provide shell access.

### Step 5: Clone the project

```bash
sudo mkdir -p /var/www/example
sudo chown your_user:your_user /var/www/example
git clone github-example:your_account/your_repo.git /var/www/example
```

The address uses the nickname in place of `git@github.com`.

### Step 6: Choose the branch

```bash
cd /var/www/example
git fetch
git branch -r
git switch main
```

`git fetch` downloads information about new commits, `git branch -r` lists the remote branches, and `git switch` changes to one.

### Step 7: Deploy updates

```bash
git status --short
git pull --ff-only
```

`git status --short` should print nothing. `--ff-only` updates only when there are no conflicting local commits, so the server never creates a merge by accident. Then install, build and restart, as your project needs.

Put the steps in a script, for example `~/deploy-example.sh` for a Node.js project:

```bash
#!/usr/bin/env bash
set -euo pipefail

cd /var/www/example
git pull --ff-only
npm ci
npm run build
pm2 restart example
echo "Deployed $(git log -1 --format='%h %s')"
```

```bash
chmod +x ~/deploy-example.sh
~/deploy-example.sh
```

`set -e` stops at the first error, so a failed build never restarts the application.

## Configuration Options Explained

**"detected dubious ownership in repository"** appears when the directory belongs to a different user from the one running Git. It is a safety check, because a repository can contain commands that run as you. The right fix is the ownership:

```bash
sudo chown -R your_user:your_user /var/www/example
```

Marking the directory as safe only hides the mismatch, and the setting applies to one user at a time:

```bash
git config --global --add safe.directory /var/www/example
```

**Changes made on the server** block a pull. Look at them first with `git diff`. `git stash` puts them aside, and they are easy to forget there. If a change matters, commit it from your development machine. If it does not, `git restore .` discards it permanently.

## How to Verify the Deployment

```bash
git remote -v
git log --oneline -1
git status
```

The remote address must contain **no token**, the latest commit should match GitHub, and the working tree should be clean.

## Common Errors and Troubleshooting

**"Permission denied (publickey)"**
The key is not on the repository, or SSH uses another one. Run `ssh -vT github-example` and look at the offered key.

**"Repository not found"**
The key belongs to a different repository, or the name is misspelled.

**"Support for password authentication was removed"**
The remote uses HTTPS with an account password. Change it: `git remote set-url origin github-example:your_account/your_repo.git`.

**"Not possible to fast-forward, aborting"**
The server has its own commits, or the branch history was rewritten. Compare with `git log --oneline HEAD..origin/main` before deciding.

## Security Best Practices

- **Never put a token in a clone address.** It is saved in `.git/config` and in your shell history.
- A token that has been pasted into a note, chat or repository should be revoked, not just deleted from the text. Git history keeps it.
- If you must use a token, choose a fine-grained one with access to a single repository and an expiry date.
- Do not run `git` with `sudo`. It creates root-owned files and the ownership error above.
- Make sure `.git` cannot be reached through the web server.

## Useful Related Commands

```bash
git switch --detach abc1234     # go back to a known good commit
git switch main                 # return to the branch
git remote set-url origin github-example:your_account/your_repo.git
```

After going back to an older commit, install and build again. Database changes are not reversed by Git.

## Conclusion

A read-only deploy key, a directory you own and a short script make deployments predictable, with no token to leak.

## Related Articles

- [Deploy a Next.js App on an Ubuntu VPS](../nodejs/deploy-nextjs-on-ubuntu-vps.md)
- [Deploy Laravel on an Ubuntu VPS](../php-laravel/deploy-laravel-on-ubuntu-vps.md)
- [Move a Git Repository with All Branches and Tags](./mirror-git-repository.md)
