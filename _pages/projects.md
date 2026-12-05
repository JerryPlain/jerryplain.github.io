---
layout: page
permalink: /projects/
title: Projects
description: Open-source robotics projects, the code and what each one taught me.
nav: true
nav_order: 4
---

{% comment %}
Every project in _data/open_source.yml as a research card
(_includes/project_card.liquid), under a heading per year like
/publications/.
{% endcomment %}

{% assign by_year = site.data.open_source | group_by: 'year' | sort: 'name' | reverse %}

{% include stars_total.liquid group='oss' %}

<div class="projects-page">
  {% for group in by_year %}
    <h2 class="rc-year">{{ group.name }}</h2>
    <ol class="rc-list">
      {% for p in group.items %}
        <li>{% include project_card.liquid project=p %}</li>
      {% endfor %}
    </ol>
  {% endfor %}
</div>
<script src="{{ '/assets/js/projects.js' | relative_url | bust_file_cache }}" defer></script>
