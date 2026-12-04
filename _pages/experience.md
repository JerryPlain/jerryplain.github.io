---
layout: page
title: Experience
permalink: /experience/
description: Where I have studied, researched and worked.
nav: true
nav_order: 2
# epigraph: lyric lines under the heading, set like the Playlist page's,
# credited by song: and artist:, set like the homepage motto's credit
epigraph:
  lines:
    - The cold never lasts, my darling
    - It just teaches the heart how to burn
  song: Click Clack Symphony
  artist: RAYE
---

{% comment %}
One section per group in _data/experience.yml. A group with no entries is
skipped, heading and all.
{% endcomment %}

{% assign groups = "education|Education|fa-graduation-cap,research|Research Experience|fa-flask,work|Work Experience|fa-briefcase" | split: "," %}

{% comment %} The epigraph: the lyric in italics, lines parted by a light slash, then the credit if there is one (styles shared with the Playlist page). {% endcomment %}
{% if page.epigraph %}
  <p class="ss-epigraph" data-reveal>
    <q class="ss-epigraph__quote">
      {%- for line in page.epigraph.lines -%}
        {{ line }}
        {%- unless forloop.last -%}
          <span class="ss-epigraph__sep"> / </span>
        {%- endunless -%}
      {%- endfor -%}
    </q>
    {%- if page.epigraph.song %}
      <span class="ss-epigraph__credit"
        >&mdash; <cite>{{ page.epigraph.song }}</cite>
        {%- if page.epigraph.artist %}, {{ page.epigraph.artist }}{% endif %}</span
      >
    {%- endif %}
  </p>
{% endif %}

<div class="experience-page">
  {% for g in groups %}
    {% assign parts = g | split: "|" %}
    {% assign key = parts[0] %}
    {% assign entries = site.data.experience[key] %}
    {% if entries and entries.size > 0 %}
      <section class="exp-group" id="{{ key }}">
        <h2 class="exp-section">
          <i class="fa-solid {{ parts[2] }}" aria-hidden="true"></i>
          {{ parts[1] }}
        </h2>
        {% include experience.liquid group=key %}
      </section>
    {% endif %}
  {% endfor %}
</div>
