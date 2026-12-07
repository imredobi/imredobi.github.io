# A simple blog

A Jekyll blog hosted at [imredobi.github.io](https://imredobi.github.io) with GitHub Pages' built-in Jekyll build.

## Publishing

1. In the repository on GitHub, open **Settings > Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
3. GitHub Pages will build the site from the repository. No custom Actions workflow is needed.

The site uses the GitHub Pages-compatible Minima theme and supported plugins. Avoid adding Jekyll plugins that GitHub Pages does not support while using the built-in build.

## Local preview

Install Ruby and Bundler, then run:

```sh
bundle install
bundle exec jekyll serve
```

Open the local URL printed by Jekyll. Changes to site files will be rebuilt automatically.

## Writing a post

Copy `POST_TEMPLATE.md` into `_posts/` and rename it using Jekyll's date format, for example `_posts/2026-12-07-first-post.md`. Replace the title, date, and tags in the front matter, then write the post below it. Posts appear newest first on the home page and in the archive; tags are listed on the archive page.
