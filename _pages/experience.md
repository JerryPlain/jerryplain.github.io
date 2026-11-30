---
layout: page
title: Experience
permalink: /experience/
description: Where I have studied, researched and worked.
nav: true
nav_order: 2
# epigraph: lyric lines under the heading, set like the Playlist page's,
# credited by song: and artist:; the song opens Apple Music (apple:) or Spotify
epigraph:
  lines:
    - The cold never lasts, my darling
    - It just teaches the heart how to burn
  song: Click Clack Symphony
  artist: RAYE
  apple: https://music.apple.com/us/album/click-clack-symphony-feat-hans-zimmer/1871085677?i=1871085694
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
        >&mdash;
        {% include song_credit.liquid
          song=page.epigraph.song
          artist=page.epigraph.artist
          apple=page.epigraph.apple
          spotify=page.epigraph.spotify
        %}</span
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
