---
title: "Laravel Artisan Commands for Migrations and Seeders"
slug: "laravel-artisan-migrations-seeders-commands"
description: "The Artisan commands you use every day: project setup, code generation, migrations and seeders, with clear warnings on data loss."
category: "PHP & Laravel"
tags:
  - laravel
  - artisan
  - migrations
  - seeders
  - php
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Artisan is Laravel's command line. This reference covers the commands used most often in development, from setting up a cloned project to creating migrations and seeders, and marks the ones that delete data.

## What You Will Learn

- How to set up a cloned Laravel project on your computer
- How to create models, migrations, seeders, requests and resources
- How to run or refresh a single migration
- How to open your development site from a phone

## Prerequisites

- PHP and Composer on your development machine
- A local MySQL database
- A Laravel project

## Required Software and Environment

- Laravel 11 or newer. Most commands also exist in older versions
- Windows, macOS or Linux. Run the commands from the project root, where the `artisan` file is

## Step-by-Step Instructions

### Step 1: Set up a cloned project

```bash
composer install
cp .env.example .env
php artisan key:generate
```

In Windows Command Prompt, use `copy` instead of `cp`. Next, enter your database details in `.env`, and continue:

```bash
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

- `migrate --seed` creates the tables and fills them with starting data.
- `storage:link` makes uploaded files visible.
- `serve` starts a development server at `http://127.0.0.1:8000`.

### Step 2: Test from another device

```bash
php artisan serve --host 0.0.0.0 --port 8080
```

`0.0.0.0` accepts connections from your local network. On the phone, open `http://your_computer_ip:8080`. Find the address with `ipconfig` on Windows or `hostname -I` on Linux. Your firewall may ask for permission.

This is for development only. Never use `artisan serve` in production.

### Step 3: Generate code

```bash
php artisan make:model Product -m
php artisan make:migration add_status_to_products_table --table=products
php artisan make:seeder ProductSeeder
php artisan make:request StoreProductRequest
php artisan make:resource ProductResource
```

- `make:model -m` creates the model and a migration together.
- `--table=products` prepares a migration that changes an existing table.
- A *request* holds validation rules, and a *resource* defines how a model becomes JSON.

Give migrations descriptive names. `add_status_to_products_table` explains itself a year later.

### Step 4: Write and run a migration

```php
public function up(): void
{
    Schema::table('products', function (Blueprint $table) {
        $table->string('status')->default('draft');
    });
}

public function down(): void
{
    Schema::table('products', function (Blueprint $table) {
        $table->dropColumn('status');
    });
}
```

```bash
php artisan migrate
```

### Step 5: Run chosen seeders

```bash
php artisan db:seed --class=PermissionSeeder
php artisan db:seed --class=RolePermissionSeeder
php artisan db:seed --class=UserSeeder
```

The order matters when one depends on another: permissions first, then roles, then users. To avoid remembering it, list them in `DatabaseSeeder`, so that `php artisan db:seed` runs them all in order.

### Step 6: Rebuild one table during development

```bash
php artisan migrate:refresh --path=/database/migrations/2026_01_10_120000_create_products_table.php
```

`--path` limits the command to one file, relative to the project root.

**Warning:** this drops the table and creates it again, so **every row in it is lost**. Never use it on a database with data you need.

## Configuration Options Explained

Commands that change the database, from safest to most destructive:

- `migrate` applies new migrations only. Suitable for production, after a backup.
- `migrate:rollback` undoes the most recent batch, and may drop tables or columns.
- `migrate:refresh` undoes **everything** and migrates again.
- `migrate:fresh` drops **all** tables without using `down`, then migrates.

The last two are for development only.

To add OAuth authentication with Passport on Laravel 11 or newer:

```bash
php artisan install:api --passport
```

Older projects use `composer require laravel/passport`, followed by `php artisan migrate` and `php artisan passport:install`.

## How to Verify the Result

```bash
php artisan migrate:status
php artisan db:show
php artisan db:table products
```

`migrate:status` shows which migrations have run, `db:show` summarises the database, and `db:table` lists a table's columns.

## Common Errors and Troubleshooting

**"Base table or view already exists"**
The table exists but the migration is not recorded, often after importing a dump. On a development database, use `migrate:fresh`. Otherwise, compare with `migrate:status` and resolve it by hand.

**"Target class [ProductSeeder] does not exist"**
Check the class name and namespace, then run `composer dump-autoload`.

**"Nothing to migrate"**
That migration has already run. Create a new one instead of editing it.

**"Cannot add foreign key constraint"**
The referenced table does not exist yet, or the column types differ. Migrations run in filename order, so the parent table needs the earlier date.

**A seeder creates duplicates**
Use `updateOrCreate()` or `firstOrCreate()` instead of `create()`.

## Security Best Practices

- Before running a destructive command, check the database with `php artisan db:show`.
- In a service provider, block these commands in production with `DB::prohibitDestructiveCommands(app()->isProduction());`.
- Do not seed production with demo accounts or weak passwords.
- Do not expose `artisan serve` to the internet.

## Useful Related Commands

```bash
php artisan list            # every available command
php artisan help migrate    # options for one command
php artisan tinker          # interactive shell
php artisan test            # run the tests
```

## Conclusion

Use `make:*` to create files, `migrate` to apply changes, and seeders for starting data. Treat `refresh` and `fresh` as development tools, because they begin by deleting your tables.

## Related Articles

- [Deploy Laravel on an Ubuntu VPS](./deploy-laravel-on-ubuntu-vps.md)
- [Install Composer on Ubuntu with Checksum Verification](./install-composer-on-ubuntu.md)
- [Create MySQL Databases and Users with Safe Privileges](../mysql/create-mysql-databases-and-users.md)
