---
title: "Back Up and Restore MongoDB with mongodump"
slug: "mongodb-backup-and-restore"
description: "Back up, restore and clone MongoDB databases, locally or on Atlas, and fix connection strings with special characters."
category: "Backup & Recovery"
tags:
  - mongodb
  - mongodump
  - mongorestore
  - atlas
  - backup
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

MongoDB's Database Tools include `mongodump` for exports and `mongorestore` for imports. They work with a local server and with MongoDB Atlas. This guide covers both, along with copying a database under a new name and the connection string mistakes that cause most failures.

## What You Will Learn

- How to install the Database Tools
- How to back up a local or Atlas database
- How to restore, with or without replacing existing data
- How to clone a database under a different name
- How to handle special characters in passwords

## Prerequisites

- A MongoDB database and a user allowed to read it (and write to it, when restoring)
- For Atlas: your computer's IP address in the project's IP access list

## Required Software and Environment

- MongoDB Database Tools 100.x. They are separate from the server
- Windows, macOS or Linux
- Replace `your_user`, `your_cluster.example.mongodb.net` and the database names

## Step-by-Step Instructions

### Step 1: Install the tools

Download them from `mongodb.com/try/download/database-tools`. On Windows, add the installed `bin` directory to the `PATH` environment variable, then open a new terminal. Check the result:

```bash
mongodump --version
mongorestore --version
```

### Step 2: Back up a database

From Atlas:

```bash
mongodump --uri="mongodb+srv://your_user@your_cluster.example.mongodb.net/example_db" --out=./backup
```

From a local server:

```bash
mongodump --uri="mongodb://your_user@127.0.0.1:27017/example_db?authSource=admin" --out=./backup
```

- `--uri` holds the address, the user and the database.
- `--out` is the target directory. The files go into `./backup/example_db`.
- There is no password in the address, so the tool asks for it. This keeps it out of your shell history.
- `authSource` names the database where the user was created. It is often `admin`, but may be the application's own database.

For a single compressed file instead of a directory:

```bash
mongodump --uri="mongodb+srv://your_user@your_cluster.example.mongodb.net/example_db" --gzip --archive=example_db.archive.gz
```

### Step 3: Restore it

```bash
mongorestore --uri="mongodb+srv://your_user@your_cluster.example.mongodb.net/" --nsInclude="example_db.*" ./backup
```

- The last argument is the directory that **contains** the database directory.
- `--nsInclude` chooses what to restore, written as `database.collection`. The `*` means all collections.

By default, `mongorestore` only inserts. Documents whose `_id` already exists are skipped with a duplicate key message, and not updated.

To replace the existing collections:

```bash
mongorestore --uri="mongodb+srv://your_user@your_cluster.example.mongodb.net/" --nsInclude="example_db.*" --drop ./backup
```

**Warning:** `--drop` deletes each collection found in the backup from the target before restoring it. Any data added since the backup is lost.

### Step 4: Clone under another name

```bash
mongorestore --uri="mongodb+srv://your_user@your_cluster.example.mongodb.net/" --nsInclude="example_db.*" --nsFrom="example_db.*" --nsTo="example_db_clone.*" ./backup
```

`--nsFrom` and `--nsTo` rename the database while restoring. This is a good way to create a test copy. Older guides use `--db` with a directory, which is now deprecated.

### Step 5: Restore a compressed archive

```bash
mongorestore --uri="mongodb+srv://your_user@your_cluster.example.mongodb.net/" --gzip --archive=example_db.archive.gz
```

Use the same `--gzip` and `--archive` options as when you created it.

## Configuration Options Explained

**Special characters in passwords.** Inside a connection string, characters such as `@`, `:`, `/`, `#` and `%` have a meaning of their own. A password containing `@` makes the tool look for the wrong host. Encode them:

- `@` becomes `%40`
- `:` becomes `%3A`
- `/` becomes `%2F`
- `#` becomes `%23`
- `%` becomes `%25`

Node.js can do it for you:

```bash
node -e "console.log(encodeURIComponent('your_password'))"
```

This is needed in your application's connection string too.

**Automated backups** cannot type a password. Put it in a YAML file, set it to mode 600, and pass it with `--config`:

```yaml
password: your_password
```

```bash
mongodump --config=/home/your_user/.mongodump.yaml --uri="mongodb+srv://your_user@your_cluster.example.mongodb.net/example_db" --gzip --archive=example_db.archive.gz
```

## How to Verify the Backup and Restore

Check a directory backup. Each collection has a `.bson` file with data and a `.metadata.json` file with its indexes:

```bash
ls -lh ./backup/example_db
```

Preview a restore without writing anything:

```bash
mongorestore --uri="mongodb+srv://your_user@your_cluster.example.mongodb.net/" --nsInclude="example_db.*" --dryRun --verbose ./backup
```

After restoring, compare the document counts in `mongosh`:

```javascript
use example_db_clone
db.getCollectionNames().forEach(c => print(c, db.getCollection(c).countDocuments()))
```

## Common Errors and Troubleshooting

**"Authentication failed"**
Wrong user, password or `authSource`. An unencoded special character in the password is the most common cause.

**"server selection error" or a timeout**
With Atlas, your IP address is usually missing from the access list. Otherwise, the server is not running or a firewall blocks it.

**"E11000 duplicate key error"**
The documents already exist. Restore to another name, or use `--drop` if replacing is what you want.

**"don't know what to do with file", or nothing is restored**
The path points one level too deep. Pass the parent directory, `./backup`, not `./backup/example_db`.

**"mongodump is not recognized"**
The `bin` directory is not in `PATH`, or the terminal was open before you added it.

## Security Best Practices

- Keep connection strings with passwords out of notes, scripts and Git.
- Create a separate database user for backups, with read access only.
- Do not add `0.0.0.0/0` to the Atlas access list for convenience. It allows the whole internet to try.
- Do not expose port 27017 on a server.

## Useful Related Commands

```bash
mongodump --uri="..." --collection=users --out=./backup   # one collection
scp -r ./backup your_user@your_server_ip:/home/your_user/ # copy it to a server
```

`mongodump` suits small and medium databases. For large production deployments, use Atlas backups or filesystem snapshots.

## Conclusion

Back up with `mongodump`, test by restoring under another name, and keep `--drop` for when you really mean it. If a connection fails, check the encoding of the password first.

## Related Articles

- [Transfer Files to and from a VPS with SCP and Rsync](../vps-linux/transfer-files-with-scp-and-rsync.md)
- [Back Up MySQL Databases with mysqldump and Cron](./backup-mysql-database.md)
- [Move a Website to a New VPS with Minimal Downtime](./move-website-to-new-vps.md)
