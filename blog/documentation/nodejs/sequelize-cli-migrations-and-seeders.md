---
title: "Sequelize CLI: Migrations and Seeders for Node.js"
slug: "sequelize-cli-migrations-and-seeders"
description: "Create, run and undo Sequelize migrations and seeders, keep credentials out of Git, and avoid commands that erase data."
category: "Node.js"
tags:
  - sequelize
  - nodejs
  - mysql
  - migrations
  - database
difficulty: "Intermediate"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Changing a production database by hand leads to environments that no longer match. Migrations solve this by storing each change as a file that can be applied, and undone, in order. This guide covers the Sequelize command-line tool for Node.js projects.

## What You Will Learn

- How to set up the Sequelize CLI
- How to create models, migrations and seeders
- How to apply and undo changes
- Which commands are unsafe in production

## Prerequisites

- A Node.js project and a running MySQL database: [How to Install and Secure MySQL on Ubuntu](../mysql/install-mysql-on-ubuntu.md)
- A database and user for the project: [Create MySQL Databases and Users with Safe Privileges](../mysql/create-mysql-databases-and-users.md)

## Required Software and Environment

- Sequelize v6 and `sequelize-cli`
- A database driver, here `mysql2`
- The commands work the same on Windows, macOS and Linux

## Step-by-Step Instructions

### Step 1: Install the packages

```bash
npm install sequelize mysql2
npm install --save-dev sequelize-cli
```

### Step 2: Create the project structure

```bash
npx sequelize-cli init
```

This creates `config`, `models`, `migrations` and `seeders`. `npx` runs the copy installed in your project.

### Step 3: Configure the connection

By default, the settings go in `config/config.json`, which tempts people to commit passwords. Use environment variables instead. Delete that file and create `config/config.js`:

```javascript
require("dotenv").config();

const base = {
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  host: process.env.DB_HOST,
  dialect: "mysql",
};

module.exports = {
  development: base,
  production: base,
};
```

Install `dotenv` with `npm install dotenv`. Then tell the CLI where the file is, in `.sequelizerc` in the project root:

```javascript
const path = require("path");

module.exports = {
  config: path.resolve("config", "config.js"),
};
```

The generated `models/index.js` loads `config.json` by name, so change that line to `config.js`.

### Step 4: Generate a model and its migration

```bash
npx sequelize-cli model:generate --name Survey --attributes name:string,description:text
```

This creates a model file **and** a migration that creates the table. `--attributes` is a comma-separated list of `name:type`, without spaces.

### Step 5: Apply the migrations

```bash
npx sequelize-cli db:migrate
```

Only migrations that have not run yet are applied. Sequelize records them in a table named `SequelizeMeta`.

### Step 6: Change an existing table

Never edit a migration that has already run elsewhere. Create a new one:

```bash
npx sequelize-cli migration:generate --name add-status-to-surveys
```

Fill in both directions:

```javascript
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("Surveys", "status", {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: "draft",
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn("Surveys", "status");
  },
};
```

`up` makes the change, and `down` reverses it.

### Step 7: Add starting data

```bash
npx sequelize-cli seed:generate --name demo-user
npx sequelize-cli db:seed:all
```

The first creates an empty seeder for you to fill in. The second runs all seeders.

## Configuration Options Explained

- `NODE_ENV` selects the section of the configuration. Without it, `development` is used. For production, write `NODE_ENV=production npx sequelize-cli db:migrate`.
- **Seeders are not tracked by default.** Running `db:seed:all` twice inserts the data twice. To track them, add `seederStorage: "sequelize"` to the configuration.

## How to Verify the Migrations

```bash
npx sequelize-cli db:migrate:status
```

Each migration is listed as `up` or `down`. You can also look in the database:

```sql
SHOW TABLES;
DESCRIBE Surveys;
```

## Common Errors and Troubleshooting

**"Unknown column" or "Table already exists"**
The database was changed by hand, so it no longer matches the history. Compare it with the output of `db:migrate:status`.

**"Please install mysql2 package manually"**
The driver is missing. Run `npm install mysql2`.

**"Access denied for user"**
The credentials are wrong or not loaded. Check that `.env` is in the directory where you run the command.

**A migration failed halfway**
MySQL commits each table change immediately, so the first part may already be applied. Undo it by hand, fix the migration and run it again. Keeping one change per migration makes this rare.

## Security Best Practices

- **Warning:** `db:migrate:undo:all` reverses every migration, which normally drops all tables **and their data**. Use it only on a development database.
- Back up before migrating production: [Back Up MySQL Databases with mysqldump and Cron](../backup-recovery/backup-mysql-database.md).
- Keep credentials in environment variables.
- Never put real passwords in a seeder. Hash them, even for demo users.

## Useful Related Commands

```bash
npx sequelize-cli db:migrate:undo        # undo the latest migration
npx sequelize-cli db:seed:undo:all       # undo all seeders
npx sequelize-cli db:seed --seed 20260110120000-demo-user.js   # run one seeder
npx sequelize-cli --help                 # list every command
```

## Conclusion

Create a migration for each change, always write `down`, and treat applied migrations as history that is not edited. Deploying a database change then becomes one predictable command.

## Related Articles

- [Create MySQL Databases and Users with Safe Privileges](../mysql/create-mysql-databases-and-users.md)
- [How to Install and Secure MySQL on Ubuntu](../mysql/install-mysql-on-ubuntu.md)
- [Back Up MySQL Databases with mysqldump and Cron](../backup-recovery/backup-mysql-database.md)
