---
layout: page
permalink: /publications/
title: Publications
description: Research I’ve had the joy of working on with others.
nav: true
nav_order: 3
---

<!-- _pages/publications.md -->

<!-- Bibsearch Feature -->

{% include stars_total.liquid group='pub' %}

{% include bib_search.liquid %}

<div class="publications">

{% bibliography --template research_card %}

</div>

<script src="{{ '/assets/js/projects.js' | relative_url | bust_file_cache }}" defer></script>
