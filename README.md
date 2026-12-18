# Imre Dobi

Source of [imredobi.github.io](https://imredobi.github.io): notes, experiments and small games.

The site has two tabs:

- **Blog** (the home page): posts written as Markdown files in `_posts/`, listed newest first. Each post is served at `/blog/<post-title>/`, and an RSS feed is at `/feed.xml`.
- **Games**: small static JavaScript games, one folder each under `games/`.

It is a plain Jekyll site built by GitHub Pages' built-in build (no Actions workflow, no theme). It uses its own layouts in `_layouts/` and one stylesheet, `assets/css/site.css`. Only plugins GitHub Pages supports are used (`jekyll-feed`, `jekyll-seo-tag`).

## Publishing

In the repository on GitHub, open **Settings > Pages**, choose **Deploy from a branch**, and select `main` and `/ (root)`. Every push to `main` rebuilds the site.

## Local preview

With Docker, from the repository root:

```sh
docker run --rm -it -p 4000:4000 -v "$PWD:/site" -w /site ruby:3.3 \
  sh -c "gem install github-pages webrick --no-document && jekyll serve --host 0.0.0.0"
```

Or with Ruby installed locally:

```sh
gem install github-pages webrick
jekyll serve
```

Then open <http://localhost:4000>. The `github-pages` gem pins the same Jekyll and plugin versions GitHub uses.

## Adding a post

1. Copy `POST_TEMPLATE.md` into `_posts/` and name it `YYYY-MM-DD-<post-title>.md`, for example `_posts/2027-01-05-trying-out-rust.md`.
2. Set `title` and `date` in the front matter and write the post below it in Markdown.

The `<post-title>` part of the file name becomes the URL: the example above is served at `/blog/trying-out-rust/`. The template itself is not published.

## Adding a game

Each game is one self-contained folder under `games/`:

```
games/<name>/
  index.md     front matter: title, description, optional thumbnail
  play.html    the game itself: a plain static page
  ...          its JS, CSS and assets
```

`index.md` holds only front matter, for example:

```yaml
---
title: Click the Target
description: Hit as many targets as you can in 20 seconds.
thumbnail: thumb.png   # optional, relative to the game folder
frame_height: 48rem    # optional, exact height of the game's frame
---
```

Without `frame_height` the frame is `min(75vh, 40rem)` tall and a taller game scrolls inside it. Set it to the game's full height (at its largest mode) so the whole game fits; on a short screen the page scrolls instead, and **Open full screen** is always there.

A game may also keep a `tests.html` (a browser page that runs its tests). It stays in the repo but is excluded from the build, so it is never published.

That is all: the Games tab finds every `games/<name>/index.md` and shows it as a card (the thumbnail, or a green placeholder without one, plus the title and description). The game's page at `/games/<name>/` shows it in a frame under the site header, with an **Open full screen** link to the bare `play.html`.

Keep `play.html` and the game's other files **without front matter**. Jekyll then copies them as they are, so `{{ }}` in a game's code is never touched. Use relative paths inside the game (`src="game.js"`), not paths starting with `/`.

The quickest start is to copy `games/click-the-target/` under a new name and edit it.
