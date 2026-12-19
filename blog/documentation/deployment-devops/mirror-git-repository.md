---
title: "Move a Git Repository with All Branches and Tags"
slug: "mirror-git-repository"
description: "Copy a complete Git repository to a new account with a bare clone and mirror push, then update every clone."
category: "Deployment & DevOps"
tags:
  - git
  - github
  - migration
  - devops
difficulty: "Intermediate"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

When a project moves to a new account or organisation, you want everything to move: all branches, all tags and the full history. This guide copies a repository completely and points existing clones at the new address.

## What You Will Learn

- How to copy a repository with all branches and tags
- Why a mirror push can be dangerous
- How to update existing copies and servers
- What is not included in a Git copy

## Prerequisites

- Read access to the old repository and write access to the new one
- A **new, empty** repository, created without a README, licence or `.gitignore`

## Required Software and Environment

- Git on Linux, macOS or Windows (use Git Bash)
- Replace `old_account`, `new_account` and `your_repo`

If both repositories are on GitHub and you are an administrator, consider **Settings > Transfer ownership** first. It also moves issues, pull requests and stars, and redirects the old address.

## Step-by-Step Instructions

### Step 1: Make a bare clone

```bash
git clone --bare git@github.com:old_account/your_repo.git
cd your_repo.git
```

A *bare* clone contains the whole history but no working files. Its directory name ends in `.git`.

### Step 2: Push everything to the new repository

```bash
git push --mirror git@github.com:new_account/your_repo.git
```

**Warning:** `--mirror` makes the destination identical to the source. Branches and tags that exist only at the destination are **deleted**. Use it only with a new, empty repository, and check the address before you press Enter.

### Step 3: Remove the temporary clone

After checking the result:

```bash
cd ..
rm -rf your_repo.git
```

### Step 4: Update existing clones

Every computer and server that uses the repository needs the new address:

```bash
git remote set-url origin git@github.com:new_account/your_repo.git
git remote -v
git fetch
```

`set-url` replaces the address in one step. Removing the remote and adding it again also works, but it loses the link between your local branches and the remote ones.

## Configuration Options Explained

- `--bare` copies branches and tags.
- `--mirror`, when cloning, copies *every* reference. On GitHub this includes internal references to pull requests, which GitHub then refuses to accept in a push. For a one-time move, `--bare` avoids those errors.

**For a simple move of one branch,** a mirror is not needed. In a normal clone:

```bash
git remote set-url origin git@github.com:new_account/your_repo.git
git push -u origin main
git push origin --tags
```

`-u` links your local branch to the new remote. Other branches stay behind.

**To keep a copy up to date over time:**

```bash
git clone --mirror git@github.com:old_account/your_repo.git
cd your_repo.git
git remote set-url --push origin git@github.com:new_account/your_repo.git
git fetch -p origin
git push --mirror
```

Repeat the last two commands for every update. `-p` also removes branches that were deleted at the source.

## How to Verify the Copy

```bash
git ls-remote --heads --tags git@github.com:old_account/your_repo.git | sort > old.txt
git ls-remote --heads --tags git@github.com:new_account/your_repo.git | sort > new.txt
diff old.txt new.txt && echo "Identical"
```

This compares every branch and tag, with its exact commit.

## Common Errors and Troubleshooting

**"! [remote rejected] refs/pull/... (deny updating a hidden ref)"**
You cloned with `--mirror`. Branches and tags were still copied. Use `--bare` to avoid the message.

**"GH001: Large files detected"**
The history contains a file over GitHub's 100 MB limit. Move it to Git LFS or remove it from the history before pushing.

**"src refspec main does not match any"**
The branch has another name, perhaps `master`. Check with `git branch -a`.

**"Permission denied" or "Repository not found"**
You lack write access to the new repository, or it does not exist yet.

**Files show as small text pointers**
The project uses Git LFS, whose files are copied separately: run `git lfs fetch --all` in the bare clone, and then `git lfs push --all` with the new address.

## Security Best Practices

- The copy includes the **full history**, with any password that was ever committed. Check this before making a repository public, and change exposed passwords.
- Update the deploy keys, webhooks, CI secrets and access rights. None of these are part of Git.
- Keep the old repository as a read-only archive until everything uses the new one.

## Useful Related Commands

```bash
git count-objects -vH      # size of the repository
git branch -r              # remote branches
git log --all --oneline -- path/to/file   # was this file ever committed?
```

## Conclusion

A bare clone and a mirror push move the complete history in two commands. The rest is administration: updating clones, servers, keys and webhooks.

## Related Articles

- [Deploy from GitHub to a VPS with Deploy Keys](./deploy-from-github-to-vps.md)
- [Move a Website to a New VPS with Minimal Downtime](../backup-recovery/move-website-to-new-vps.md)
- [SSH Keys, Custom Ports and Hardening on Ubuntu](../vps-linux/ssh-login-and-hardening.md)
