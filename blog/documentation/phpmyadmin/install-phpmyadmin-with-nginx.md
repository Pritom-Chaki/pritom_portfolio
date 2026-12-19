---
title: "Install and Secure phpMyAdmin with Nginx"
slug: "install-phpmyadmin-with-nginx"
description: "Install phpMyAdmin on Ubuntu with Nginx and PHP-FPM, and protect it with a second password or an SSH tunnel."
category: "phpMyAdmin"
tags:
  - phpmyadmin
  - nginx
  - mysql
  - php-fpm
  - security
difficulty: "Intermediate"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

phpMyAdmin gives MySQL a web interface. Ubuntu's package configures Apache automatically but not Nginx, so a few extra steps are needed. Because it exposes your database to the browser, this guide treats access control as part of the installation.

## What You Will Learn

- How to install phpMyAdmin from Ubuntu's repository
- How to connect it to Nginx and PHP-FPM
- How to limit who can reach it
- Why the root login is refused

## Prerequisites

- Nginx, PHP-FPM and MySQL running: [How to Install Nginx on an Ubuntu VPS](../nginx/install-nginx-on-ubuntu-vps.md), [Install PHP and PHP-FPM on Ubuntu and Manage Versions](../php-laravel/install-php-on-ubuntu.md), [How to Install and Secure MySQL on Ubuntu](../mysql/install-mysql-on-ubuntu.md)
- A MySQL user with a password: [Create MySQL Databases and Users with Safe Privileges](../mysql/create-mysql-databases-and-users.md)
- HTTPS on the domain, because you will send database passwords through it

## Required Software and Environment

- Ubuntu 24.04 LTS, which packages phpMyAdmin 5.2.1, or 26.04 LTS, which packages 5.2.3
- PHP-FPM. The examples use 8.5, so check yours with `ls /run/php/`

## Step-by-Step Instructions

### Step 1: Install phpMyAdmin

Install PHP-FPM **before** this step, so that apt has less reason to bring in Apache.

```bash
sudo apt update
sudo apt install phpmyadmin php-mbstring php-zip php-gd php-curl -y
```

The installer asks two questions:

1. **Which web server to configure:** it lists Apache and lighttpd, not Nginx. Select **neither**: press Tab to reach OK, then Enter.
2. **Configure the database with dbconfig-common:** choose Yes and leave the password empty to have one generated. This is for phpMyAdmin's own storage, not for your login.

Check whether Apache was installed as well:

```bash
systemctl is-active apache2
```

If it prints `active`, run `sudo systemctl disable --now apache2` so that it does not compete for port 80.

### Step 2: Make it available to Nginx

```bash
sudo ln -s /usr/share/phpmyadmin /var/www/html/phpmyadmin
```

The files stay where the package installed them, so system updates continue to work.

### Step 3: Create a password for the page itself

This adds a login *in front of* phpMyAdmin's own:

```bash
sudo apt install apache2-utils -y
sudo htpasswd -c /etc/nginx/.htpasswd-pma your_name
```

`htpasswd` asks for a password and stores it as a hash. `-c` creates the file, so leave it out when adding more users. The package contains only tools and does not install the Apache server.

### Step 4: Configure Nginx

Edit the site that should serve it, for example `/etc/nginx/sites-available/example.com`, and add this **inside** the HTTPS `server` block:

```nginx
    location ^~ /phpmyadmin {
        root /var/www/html;
        index index.php;

        auth_basic "Restricted";
        auth_basic_user_file /etc/nginx/.htpasswd-pma;

        location ~ ^/phpmyadmin/(libraries|templates|setup)/ {
            deny all;
        }

        location ~ ^/phpmyadmin/.+\.php$ {
            try_files $uri =404;
            fastcgi_pass unix:/run/php/php8.5-fpm.sock;
            fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
            include fastcgi_params;
        }
    }
```

```bash
sudo nginx -t && sudo systemctl reload nginx
```

### Step 5: Log in

Open `https://example.com/phpmyadmin/`. Enter the page password first, then the name and password of a **MySQL** user.

## Configuration Options Explained

- `^~` makes this block take priority over regular expression rules elsewhere in the server block, such as a Laravel site's PHP rule.
- `root /var/www/html` joins with `/phpmyadmin`, which leads to the link from Step 2.
- `auth_basic` adds the first password.
- The `deny all` block covers directories that visitors never need. It must come **before** the PHP block, because Nginx uses the first regular expression that matches.
- `try_files $uri =404` stops Nginx from passing files that do not exist to PHP.

**If your IP address is fixed,** limit access to it as well:

```nginx
        allow your_office_ip;
        deny all;
```

Put these lines next to `auth_basic`.

## How to Verify the Installation

```bash
curl -I https://example.com/phpmyadmin/
curl -I -u your_name https://example.com/phpmyadmin/
```

The first should return `401`, which shows that the page password is required. The second asks for it and should return `200`.

## Common Errors and Troubleshooting

**"Access denied for user 'root'@'localhost'" (1698)**
MySQL's root account uses `auth_socket`, which does not work from a web page. This is a good default. Log in with another MySQL user.

**502 Bad Gateway**
The socket name does not match your PHP version. Compare it with `ls /run/php/`.

**404 Not Found**
The link is missing, or you edited a different server block from the one that answers. Check `ls -l /var/www/html/`.

**The page has no styling**
A caching rule elsewhere is catching the CSS files. Confirm that `^~` is present.

**"The mbstring extension is missing"**
Install the package for the version FPM uses, such as `php8.5-mbstring`, and reload FPM.

**A large import fails**
Raise the upload limits as described in [Configure Nginx and PHP-FPM for Laravel](../nginx/nginx-laravel-php-fpm-configuration.md), or import on the command line, which is much faster: [Restore a MySQL Backup and Import Large SQL Files](../backup-recovery/restore-mysql-database-import-sql.md).

## Security Best Practices

- Bots scan the internet for `/phpmyadmin` constantly. Always keep a second barrier in front of it.
- The safest option is not to publish it at all. Let it listen on the server only, and reach it through an SSH tunnel such as `ssh -L 8081:127.0.0.1:8081 your_user@your_server_ip`:

```nginx
server {
    listen 127.0.0.1:8081;
    root /var/www/html;
    index index.php;

    location ~ ^/phpmyadmin/.+\.php$ {
        try_files $uri =404;
        fastcgi_pass unix:/run/php/php8.5-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
        include fastcgi_params;
    }
}
```

With the tunnel open, visit `http://127.0.0.1:8081/phpmyadmin/` on your own computer.

- Never use it over plain HTTP.
- Keep it updated, and remove it when you no longer use it.

## Useful Related Commands

```bash
dpkg -s phpmyadmin | grep Version            # installed version
sudo tail -f /var/log/nginx/error.log        # watch for errors
sudo rm /var/www/html/phpmyadmin             # unpublish it without uninstalling
sudo apt remove phpmyadmin                   # uninstall it
```

## Conclusion

phpMyAdmin is a convenience tool with full access to your data. Set it up behind a second password, or better still an SSH tunnel, and use the command line for large imports and exports.

## Related Articles

- [Install phpMyAdmin Manually from the Official Release](./install-phpmyadmin-manually.md)
- [Create MySQL Databases and Users with Safe Privileges](../mysql/create-mysql-databases-and-users.md)
- [How to Install and Secure MySQL on Ubuntu](../mysql/install-mysql-on-ubuntu.md)
