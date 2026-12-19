---
title: "Create, Rename, Delete and Zip Directories on a Linux Server"
slug: "manage-files-and-directories"
description: "Practical file management on a VPS: creating and renaming project folders, deleting safely, and working with zip archives."
category: "VPS & Linux"
tags:
  - linux
  - bash
  - zip
  - vps
  - server-administration
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Setting up a site on a VPS involves a lot of small file operations: creating folders, renaming a project, unpacking an archive, clearing out an old build. This guide collects the commands for those jobs and shows how to use the destructive ones without losing something you need.

## What You Will Learn

- How to create, rename and inspect directories
- How to delete files safely, including hidden ones
- How to create and extract zip archives
- What else to update after renaming a site directory

## Prerequisites

- A server or any Linux machine with terminal access
- A user with sudo rights for paths such as `/var/www`

## Required Software and Environment

- Ubuntu 24.04 LTS or 26.04 LTS with Bash
- `zip` and `unzip`, installed in Step 4

The examples use `/var/www/example`. Replace it with your own path.

## Step-by-Step Instructions

### Step 1: Create project directories

```bash
sudo mkdir -p /var/www/example/frontend /var/www/example/backend
sudo chown -R your_user:your_user /var/www/example
```

`mkdir -p` creates missing parent directories and does not complain if the directory exists. The `chown` makes your own user the owner, so you can work there without `sudo`.

### Step 2: Rename or move a directory

```bash
sudo mv /var/www/old_name /var/www/new_name
```

If `new_name` does **not** exist, this is a rename. If it **does** exist, `old_name` is moved *inside* it. Check first with `ls -d /var/www/new_name`.

Renaming a live site breaks whatever points to the old path. Afterwards, update:

- the `root` or `alias` lines in your Nginx configuration, then test and reload Nginx
- the PM2 process, which remembers its old working directory. Delete it and start it again from the new path
- cron jobs and deployment scripts

### Step 3: Delete files and directories

To remove an **empty** directory:

```bash
sudo rmdir /var/www/example_empty
```

`rmdir` refuses to remove a directory that has anything in it, which makes it the safest choice.

**Warning:** `rm -rf` deletes permanently, without asking. There is no recycle bin. Look at the target first:

```bash
ls -la /var/www/old_project
sudo rm -rf /var/www/old_project
```

- `-r` deletes directories and their contents.
- `-f` skips confirmations and ignores missing files.

To empty a directory but keep it, including hidden files such as `.git` and `.env`:

```bash
sudo find /var/www/example -mindepth 1 -print | head -20
sudo find /var/www/example -mindepth 1 -delete
```

The first command previews what will be deleted, and the second deletes it. `-mindepth 1` protects the directory itself. Many guides use `rm -rf /path/*` here, but `*` skips hidden files, and variations with `.*` are easy to get wrong.

### Step 4: Work with zip archives

```bash
sudo apt install zip unzip -y
```

Create an archive of a directory:

```bash
cd /var/www/example
zip -r uploads.zip uploads
```

`-r` includes everything inside the directory. Run the command from the parent directory, so the archive holds `uploads/...` and not a long server path.

List the contents before extracting, then extract to a chosen place:

```bash
unzip -l uploads.zip
unzip uploads.zip -d /var/www/example/restored
```

`unzip` asks before overwriting. Use `-n` to never overwrite existing files, or `-o` to always overwrite them.

## Configuration Options Explained

Zip is convenient when the archive will be opened on Windows. For Linux-to-Linux copies, `tar` is usually better because it keeps ownership and permissions when extracted as root:

```bash
tar -czf site.tar.gz -C /var/www example
sudo tar -xzpf site.tar.gz -C /var/www
```

- `-c` creates and `-x` extracts
- `-z` compresses with gzip
- `-p` restores the stored permissions
- `-f` names the archive
- `-C` changes to a directory first

## How to Verify the Result

```bash
ls -la /var/www/example
du -sh /var/www/example
unzip -t uploads.zip
```

`ls -la` includes hidden files, `du -sh` shows the total size, and `unzip -t` tests the archive. A good archive ends with "No errors detected in compressed data".

## Common Errors and Troubleshooting

**"rmdir: failed to remove: Directory not empty"**
It has contents, perhaps hidden. Check with `ls -la`.

**"Permission denied"**
You do not own the path. Use `sudo`, or fix the owner as described in [Linux File Permissions for Web Apps: chmod and chown Explained](./linux-file-permissions-for-web-apps.md).

**"No space left on device" while zipping**
The archive needs free space next to the original. Check with `df -h`, and write the archive to another disk if needed.

**The extracted site returns 403**
Extracted files belong to whoever ran `unzip`. Set the owner and permissions again.

## Security Best Practices

- Type the full path in destructive commands. Do not rely on the directory you think you are in.
- Never run `rm -rf "$DIR"/*` in a script without checking that the variable is set. An empty variable turns it into `/*`. Writing `"${DIR:?}"` makes the shell stop instead.
- Never leave archives or database dumps in a public web directory. Anyone who guesses the name can download them.
- Take a backup before you delete a project: [Back Up MySQL Databases with mysqldump and Cron](../backup-recovery/backup-mysql-database.md).

## Useful Related Commands

```bash
df -h                                   # free disk space
du -sh /var/www/* | sort -h             # size of each project
cp -a source/ destination/              # copy, keeping permissions and dates
find /var/www -name "*.zip" -size +100M # find large archives
```

## Conclusion

Creating and moving files is easy to undo, but deleting is not. Preview first, use full paths, and choose `rmdir` or `find ... -delete` when you want the command itself to protect you.

## Related Articles

- [Linux File Permissions for Web Apps: chmod and chown Explained](./linux-file-permissions-for-web-apps.md)
- [Transfer Files to and from a VPS with SCP and Rsync](./transfer-files-with-scp-and-rsync.md)
- [Move a Website to a New VPS with Minimal Downtime](../backup-recovery/move-website-to-new-vps.md)
