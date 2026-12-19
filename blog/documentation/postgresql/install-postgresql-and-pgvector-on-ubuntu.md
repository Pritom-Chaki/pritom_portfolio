---
title: "Install PostgreSQL and pgvector on Ubuntu"
slug: "install-postgresql-and-pgvector-on-ubuntu"
description: "Install PostgreSQL from the official repository with pgvector, create a role and database, and run a vector similarity search."
category: "PostgreSQL"
tags:
  - postgresql
  - pgvector
  - ubuntu
  - database
  - ai
difficulty: "Intermediate"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

PostgreSQL is a powerful open-source database, and the `pgvector` extension lets it store and search embeddings, the number lists used in semantic search and AI features. This guide installs both from the official PostgreSQL repository.

## What You Will Learn

- How to add the official PostgreSQL package repository
- How to install a chosen major version with pgvector
- How to create a role and a database
- How to enable pgvector and run a similarity search

## Prerequisites

- An Ubuntu server with a sudo user: [Initial Ubuntu VPS Setup: User, Updates and Firewall](../vps-linux/initial-ubuntu-vps-setup.md)
- Basic knowledge of SQL

## Required Software and Environment

- Ubuntu 22.04, 24.04 or 26.04 LTS, all supported by the repository
- PostgreSQL 16 in the examples. Replace `16` for another version. The newest major version in December 2026 is 19

Version 16 still receives updates. For a new project without version requirements, consider a newer one, as each major version is supported for about five years.

## Step-by-Step Instructions

### Step 1: Add the PostgreSQL repository

```bash
sudo apt update
sudo apt install -y postgresql-common
sudo /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh -y
```

`postgresql-common` contains a setup script from the PostgreSQL packagers. It detects your Ubuntu version, then adds the signing key and repository. `-y` skips the confirmation.

### Step 2: Install PostgreSQL and pgvector

```bash
sudo apt install -y postgresql-16 postgresql-16-pgvector
```

The number in **both** package names must match, because the extension is built for one major version.

### Step 3: Make sure it starts on boot

```bash
sudo systemctl enable --now postgresql
```

The service name is lowercase. `PostgreSQL` with capitals gives "Unit not found".

### Step 4: Create a role and a database

PostgreSQL calls users *roles*. The installation creates a Linux user and a role, both named `postgres`, for administration:

```bash
sudo -u postgres createuser --pwprompt example_user
sudo -u postgres createdb --owner=example_user example_db
```

- `sudo -u postgres` runs the command as that administrator.
- `--pwprompt` asks for the new role's password without showing it.
- `--owner` gives the role full control over this one database.

### Step 5: Enable pgvector in the database

```bash
sudo -u postgres psql -d example_db -c "CREATE EXTENSION IF NOT EXISTS vector;"
```

Run this once in **each** database that needs it. The package is called `pgvector`, but the extension is called `vector`.

### Step 6: Try a similarity search

```bash
psql -h 127.0.0.1 -U example_user -d example_db
```

```sql
CREATE TABLE items (id bigserial PRIMARY KEY, embedding vector(3));
INSERT INTO items (embedding) VALUES ('[1,2,3]'), ('[4,5,6]');
SELECT id, embedding <-> '[3,1,2]' AS distance FROM items ORDER BY distance LIMIT 5;
```

`vector(3)` sets the number of dimensions. In real use, it must match your embedding model. `<->` is the Euclidean distance, and `<=>` is the cosine distance.

## Configuration Options Explained

The configuration is in `/etc/postgresql/16/main/`:

- `postgresql.conf`: general settings. `listen_addresses = 'localhost'` keeps the server private.
- `pg_hba.conf`: who may connect, and how they prove their identity.

In `pg_hba.conf`, `peer` means that the Linux username must equal the role name, and it applies to local socket connections. `scram-sha-256` means a password. This explains why `-h 127.0.0.1` matters above: it uses a network connection with a password instead of `peer`.

For large tables, an index speeds up searches in exchange for approximate results:

```sql
CREATE INDEX ON items USING hnsw (embedding vector_cosine_ops);
```

Use `vector_cosine_ops` with `<=>`, and `vector_l2_ops` with `<->`. If they do not match, the index is not used.

## How to Verify the Installation

```bash
pg_lsclusters
sudo -u postgres psql -c "SELECT version();"
sudo -u postgres psql -d example_db -c "\dx"
```

`pg_lsclusters` should show version 16, port 5432 and the status `online`. `\dx` should list `vector`.

## Common Errors and Troubleshooting

**"Peer authentication failed for user"**
You connected through the local socket as a different Linux user. Add `-h 127.0.0.1`.

**"could not open extension control file ... vector.control"**
pgvector is not installed for the running version. Compare `pg_lsclusters` with the package name.

**"permission denied to create extension"**
Create it as the `postgres` administrator, as in Step 5.

**PostgreSQL listens on port 5433**
Another version already uses 5432. `pg_lsclusters` shows both.

**"expected 3 dimensions, not 1536"**
The column size differs from your model's output. Define the column with the right number.

## Security Best Practices

- Do not open port 5432 to the internet. Use an SSH tunnel: `ssh -L 5433:127.0.0.1:5432 your_user@your_server_ip`.
- Do not let applications connect as `postgres`.
- Back up with `pg_dump`, and practise restoring before you depend on it.
- Install minor updates promptly with `apt upgrade`. They contain fixes and do not change the data format. A new *major* version needs a planned upgrade.

## Useful Related Commands

```bash
sudo -u postgres psql                  # administrator prompt; \q to leave
sudo -u postgres psql -c "\l"          # list databases
sudo -u postgres psql -c "\du"         # list roles
sudo systemctl reload postgresql       # apply changes to pg_hba.conf
```

## Conclusion

You have a supported PostgreSQL from the official repository, a separate role for your application, and vector search ready to use. Keep the version numbers in step when you upgrade.

## Related Articles

- [Initial Ubuntu VPS Setup: User, Updates and Firewall](../vps-linux/initial-ubuntu-vps-setup.md)
- [How to Install and Secure MySQL on Ubuntu](../mysql/install-mysql-on-ubuntu.md)
- [SSH Keys, Custom Ports and Hardening on Ubuntu](../vps-linux/ssh-login-and-hardening.md)
