---
title: "Transfer Files to and from a VPS with SCP and Rsync"
slug: "transfer-files-with-scp-and-rsync"
description: "Copy files between your computer and a server, or between two servers, with scp and rsync, including resuming and checksums."
category: "VPS & Linux"
tags:
  - scp
  - rsync
  - ssh
  - linux
  - vps
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Sooner or later you need to move a database dump, a folder of uploads or a whole site between your computer and a server. `scp` and `rsync` both do it over SSH, with no FTP server to install. Use `scp` for a quick copy, and `rsync` for anything large or repeated.

## What You Will Learn

- How to upload and download with `scp`
- How to copy directly between two servers
- How to use `rsync` for large or resumable transfers
- How to confirm that a file arrived intact

## Prerequisites

- SSH access to the server: [SSH Keys, Custom Ports and Hardening on Ubuntu](./ssh-login-and-hardening.md)
- Read permission on the source and write permission at the destination

## Required Software and Environment

- `scp`: included with Windows 10 and later, macOS and Linux
- `rsync`: standard on most Linux systems, and needed on **both** ends. On Windows, run it from WSL
- Replace `your_user`, `your_server_ip` and the paths with your own

## Step-by-Step Instructions

### Step 1: Download a file from the server

Run this on **your computer**, not on the server:

```bash
scp -C your_user@your_server_ip:/home/your_user/backup.sql ./
```

The format is always `scp source destination`. The remote side is written `user@host:/path`.

- `-C` compresses the data in transit. It helps with text such as SQL dumps, but not with zip files or images.

On Windows, quote the path and leave off the trailing backslash:

```powershell
scp -C your_user@your_server_ip:/home/your_user/backup.sql "D:\data"
```

A path written as `"D:\data\"` can fail, because the last backslash is read as escaping the quote.

### Step 2: Upload a file or a folder

```bash
scp uploads.zip your_user@your_server_ip:/home/your_user/
scp -r ./uploads your_user@your_server_ip:/home/your_user/
```

- `-r` copies a directory and its contents.

Upload to your home directory first, then move files into place with `sudo mv`. Your user normally has no write access to system paths, and `scp` cannot use `sudo`.

### Step 3: Use a different SSH port

```bash
scp -P 2222 uploads.zip your_user@your_server_ip:/home/your_user/
```

Note the **capital** `-P`. In `ssh` the port option is a lowercase `-p`.

### Step 4: Copy between two servers

Log in to the first server and send the file to the second:

```bash
scp /var/www/example/uploads.zip your_user@new_server_ip:/home/your_user/
```

### Step 5: Use rsync for larger transfers

```bash
rsync -avz --partial --progress -e ssh your_user@your_server_ip:/home/your_user/backup.sql ./
```

- `-a` (archive) keeps permissions, dates and links, and includes subdirectories.
- `-v` lists the files.
- `-z` compresses during transfer.
- `--partial` keeps an interrupted file, so the next run can reuse it.
- `--progress` shows speed and percentage.
- `-e ssh` uses SSH. The word `ssh` is required after `-e`. For another port, write `-e "ssh -p 2222"`.

Run the same command again and only the differences are sent.

To copy a directory:

```bash
rsync -avz --dry-run /var/www/example/uploads/ your_user@new_server_ip:/home/your_user/uploads/
```

`--dry-run` lists what would happen without copying anything. Remove it when the list looks right.

## Configuration Options Explained

**The trailing slash matters in rsync:**

- `uploads/` copies the *contents* of the directory.
- `uploads` copies the directory *itself*, so you can end up with `uploads/uploads`.

**Warning:** `--delete` removes files at the destination that no longer exist at the source. It is right for an exact mirror and disastrous with the paths swapped. Always run it with `--dry-run` first.

## How to Verify the Transfer

Compare checksums on both sides:

```bash
sha256sum backup.sql
```

On Windows:

```powershell
Get-FileHash .\backup.sql -Algorithm SHA256
```

Identical values mean identical files. The letter case does not matter.

## Common Errors and Troubleshooting

**"Permission denied" at the destination**
Your user cannot write there. Upload to your home directory and move the file with `sudo`.

**"No such file or directory"**
Check the remote path with `ssh your_user@your_server_ip ls -l /path`. Linux paths are case-sensitive.

**"rsync: command not found"**
It is missing on one side. Run `sudo apt install rsync`.

**The transfer stops partway**
Use `rsync` with `--partial` and run the same command again.

**wget does not find the file**
`wget` downloads web addresses. It cannot fetch a file by its path on another server, so use `scp` or `rsync`.

## Security Best Practices

- Do not put a dump in a public web folder to download it "just for a minute". Use `scp`.
- Do not `chmod 777` a backup to make it downloadable. Change its owner: `sudo chown your_user backup.sql`.
- Delete copies from both servers when you have finished.
- Database dumps contain personal data. Keep downloaded copies on an encrypted disk.

## Useful Related Commands

```bash
sftp your_user@your_server_ip     # interactive session with get, put and ls
rsync -avz --exclude node_modules --exclude .git ./project/ myserver:/home/your_user/project/
du -sh uploads                    # check the size before copying
```

## Conclusion

`scp` is enough for a single file. When the transfer is large, repeated or likely to be interrupted, use `rsync`, preview with `--dry-run`, and compare checksums for anything important.

## Related Articles

- [SSH Keys, Custom Ports and Hardening on Ubuntu](./ssh-login-and-hardening.md)
- [Back Up MySQL Databases with mysqldump and Cron](../backup-recovery/backup-mysql-database.md)
- [Move a Website to a New VPS with Minimal Downtime](../backup-recovery/move-website-to-new-vps.md)
