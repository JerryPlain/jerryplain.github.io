---
layout: page
title: Experience
permalink: /experience/
description: Labs and teams I’ve had the privilege to learn from.
# Off the navbar and the search since 2027-01-01, and no page links here; it
# still opens by its address. To bring it back: nav: true
nav: false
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
One column per group in _data/experience.yml, side by side on wide screens
(after breadli428.github.io): Research Experience on the left, Education on
the right. A group with no entries is skipped, heading and all.
{% endcomment %}

{% assign groups = "research|Research Experience|fa-flask,education|Education|fa-graduation-cap" | split: "," %}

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

<div class="experience-page exp-cols">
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
