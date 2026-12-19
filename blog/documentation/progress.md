# Progress

Internal reference. Do not publish this file. Last updated: 2026-12-20.

## Status

- Phase 1, analysis: done. 20 of 20 source files read.
- Phase 2, planning: done. 41 articles in 12 categories.
- Phase 3, writing: done. 41 of 41.
- Phase 4, review: partly done, see below.

## Checks that passed

- Every article has all required sections and metadata.
- Every internal link points to an existing file.
- Every article compiles as MDX with the site's own MDX version.
- Every Bash block passes a syntax check.

## Checks still open

- `nginx -t` on the Nginx examples.
- Running the `keytool`, Git mirror and `powercfg` commands.
- An automated comparison of the articles with the credentials in the notes.
- Nothing was run on a live server. Follow each guide once on a test VPS before publishing it.

Articles with a specific open point are marked "Check before publishing" in the [source mapping](./source-mapping.md).
