# Technical Knowledge Base

41 step-by-step tutorials on servers, deployment, databases, Laravel, Node.js and Flutter, written from a personal collection of commands and notes.

- [Documentation index and publishing order](./documentation-index.md)
- [Analysis report](./analysis-report.md): what the source notes contained, what is missing
- [Source mapping](./source-mapping.md): which note each article came from
- [Progress](./progress.md): status, and what still needs testing

The last three are internal. Do not publish them.

## Conventions

- Articles target Ubuntu 24.04 LTS and 26.04 LTS unless they say otherwise.
- Placeholders look like `your_user`, `your_server_ip`, `example.com` and `/var/www/example`. Replace them with your own values.
- Commands are explained directly below each code block.
- The title is in the frontmatter only, like the existing posts on the site, where the page template prints it.

## Before publishing on the portfolio

The site reads posts differently from these files, so each article needs a few changes when it is copied to `src/content/blog`:

1. Rename the file from `.md` to `.mdx`.
2. Add a `date` field. The site sorts and displays posts by `date` and does not read `createdAt`.
3. Change links such as `../nginx/install-nginx-on-ubuntu-vps.md` to `/blog/install-nginx-on-ubuntu-vps`. Link only to articles that are already live.
4. Remember that the site ignores `published: false`. Any file placed in that folder goes live with the next build.

The articles avoid Markdown tables, because the site's MDX setup has no GFM plugin. All of them compile as MDX.
