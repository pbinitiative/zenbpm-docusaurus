# ZenBPM Documentation

This repository builds and publishes the **ZenBPM documentation website** using
[Docusaurus](https://docusaurus.io/). It pulls Markdown content from the main
[zenbpm](https://github.com/pbinitiative/zenbpm) repository, renders the OpenAPI
and proto API references, and deploys the finished site.

📖 **Read the docs:**

[ZenBPM Documentation Website](https://zenbpm.pbinitiative.org/)

## ⚠️ Where to edit documentation

**Do not edit documentation content in this repository.**

This repo only *builds and publishes* the site. All documentation content lives in
the [`docs/` folder of the main zenbpm repository](https://github.com/pbinitiative/zenbpm/tree/main/docs).

Edit it there - changes merged into the `main` branch of `zenbpm` are synced into
this repository and deployed automatically.

Two kinds of content are the exception and are written in this repository:

- Blog posts. See [Writing a blog post](#writing-a-blog-post).
- Pages that are the same for every ZenBPM version, in `src/pages/`: Compare, the FAQ and
  Examples. They are not part of the versioned documentation, so they describe the
  current release only.

## Documentation rules

Structure content into four distinct types (based on the
[Diátaxis](https://diataxis.fr/) framework) and don't mix them:

- **Tutorials** - guided, step-by-step learning for beginners.
- **How-to guides** - goal-focused tasks with clear, concise steps.
- **Reference** - factual, structured lookup. No instructions or theory.
- **Explanations** - background and "why" context. No procedures or specs.

## Run the site locally

Requires [Node.js](https://nodejs.org/) (v18 or higher). Running locally lets you preview live
changes from `zenbpm/docs`.

By default, this expects the ZenBPM repository to be cloned in a folder named
`zenbpm` next to this repository:

```
parent/
├── zenbpm/                 # main repo (docs content)
└── zenbpm-docusaurus/      # this repo
```

If the main repository lives elsewhere, set its path in a `.env` file:

```
ZENBPM_SRC=/path/to/zenbpm
```

Then start the preview:

```
npm install
npm run preview
```

## Writing a blog post

Blog posts live in the `blog/` folder of this repository and are published at
[zenbpm.pbinitiative.org/blog](https://zenbpm.pbinitiative.org/blog). Unlike the docs,
they are not versioned.

1. Add a Markdown file named `YYYY-MM-DD-short-title.md` to `blog/`. The date in the
   name becomes the post's date. For a post with images, use a folder instead,
   `blog/YYYY-MM-DD-short-title/index.md`, and keep the images next to it.
2. Start the file with front matter, and mark the end of the excerpt shown on the
   blog index with `<!-- truncate -->`:

   ```md
   ---
   slug: short-title
   title: The title readers see
   authors: [tomas]
   tags: [release]
   ---

   One or two sentences for the blog index.

   <!-- truncate -->

   The rest of the post.
   ```

3. Use only authors listed in `blog/authors.yml` and tags listed in `blog/tags.yml`.
   Add a new author or tag there first, otherwise the build fails.
4. Preview the post with `npm start` and open http://localhost:3000/blog.
5. Open a pull request. The internal links check runs on it, and the post goes live
   once it is merged into `main`.

Link to documentation pages with site paths, such as `/category/getting-started`.
They always point to the latest docs version.

## Versioning

To publish a new version of the documentation, run:

```
npm run version -- v1.2.3
```

This automatically:

- Copies the current OpenAPI spec and proto file with a version suffix.
- Creates the Docusaurus docs version.
- Updates versioned docs to reference the version-specific specs.

`docusaurus.config.js` dynamically generates the redocusaurus spec entries from
`versions.json`.

## Publishing

Deployment is automatic. Documentation from the `docs/` folder of the `zenbpm`
repository's `main` branch is pushed into this repository, and any change to this
repository's `main` branch is deployed to the live site.
