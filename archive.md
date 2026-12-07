---
layout: page
title: Archive
permalink: /archive/
---

{% if site.posts.size > 0 %}
## All posts

<ul class="archive-list">
  {% for post in site.posts %}
  <li>
    <time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%b %-d, %Y" }}</time>
    <a href="{{ post.url | relative_url }}">{{ post.title | escape }}</a>
  </li>
  {% endfor %}
</ul>
{% else %}
There are no posts yet. Check back soon.
{% endif %}

{% if site.tags.size > 0 %}
## Browse by tag

<ul class="tag-list">
  {% for tag in site.tags %}
  <li><a href="#{{ tag[0] | slugify }}">{{ tag[0] | escape }}</a></li>
  {% endfor %}
</ul>

{% for tag in site.tags %}
<h3 id="{{ tag[0] | slugify }}">{{ tag[0] | escape }}</h3>
<ul class="archive-list">
  {% for post in tag[1] %}
  <li>
    <time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%b %-d, %Y" }}</time>
    <a href="{{ post.url | relative_url }}">{{ post.title | escape }}</a>
  </li>
  {% endfor %}
</ul>
{% endfor %}
{% endif %}
