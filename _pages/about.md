---
layout: about
title: Home
permalink: /
subtitle: Fiery red, forever fearless
# The portrait beside the intro. Alternatives cropped from the same Alps photo:
#   /assets/img/avatar/alps-head.jpg  head and shoulders, head centred (same as Google Scholar)
#   /assets/img/avatar/alps-full.jpg  whole figure on the stump, valley behind
#   /assets/img/avatar/alps-half.jpg  waist up, wider (alps-half-close is this 1.2x closer,
#                                     alps-half-closer 1.35x with the hands at the edge)
#   /assets/img/avatar/alps-bust.jpg  head and shoulders, looser, head higher
#   /assets/img/head2.jpg             the sunset portrait from the old hero
#   /assets/img/avatar/alps-chest.jpg chest up, 1.36x closer than alps-half; fine in a circle,
#                                     but a square frame's corners would show a hand
# In use: alps-chest-square, alps-half box (105,45,515,455), a little closer than
# alps-chest and cut off above both hands, so the squircle's corners stay clean
profile_photo: /assets/img/avatar/alps-chest-square.jpg
# Credited under the tagline in small, faint type, so the quote reads as a quote
subtitle_source: Sunset
subtitle_source_by: Caroline Polachek

# A song at the foot of the page (_includes/song_player.liquid): a little record beside the
# visitor globe that plays the 30-second Apple Music preview on a click, never on its own.
# preview, apple and cover come from the iTunes Search API (the folklore deluxe edition's
# "the lakes (bonus track)"); the cover is saved in assets/img/music/.
song_player:
  song: the lakes
  artist: Taylor Swift
  preview: https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/9e/16/a4/9e16a43f-598b-ecd7-10e9-7a768c7bf4b5/mzaf_13643279992956512311.plus.aac.p.m4a
  apple: https://music.apple.com/us/album/the-lakes-bonus-track/1528112358?i=1528112564
  cover: /assets/img/music/the-lakes.jpg

selected_papers: true # includes a list of papers marked as "selected={true}"

announcements:
  enabled: true # includes a list of news items
  scrollable: true # the home box shows five items and scrolls for the rest (custom.css + home-effects.js)
  limit: # leave blank: every item is rendered, the box itself hides the rest

latest_posts:
  enabled: false
  scrollable: true # adds a vertical scroll bar if there are more than 3 new posts items
  limit: 3 # leave blank to include all the blog posts
---

I am Shijie Zhou, a Master's student in Robotics, Cognition, Intelligence at the [Technical University of Munich](https://www.tum.de/en/). I work on **robot learning, embodied intelligence and learning-based control**, towards general-purpose robots that act reliably in the real world.

The question that drives me: _how can we build a scalable robot-learning flywheel that unifies perception, whole-body control and dexterous manipulation?_

<p class="pg-hobbies">
  Away from the lab, I enjoy
  <span class="pg-hobby"><i class="fa-solid fa-headphones" aria-hidden="true"></i>music</span>,
  <span class="pg-hobby"><i class="fa-solid fa-tv" aria-hidden="true"></i>TV shows</span>
  and <span class="pg-hobby"><i class="fa-solid fa-earth-europe" aria-hidden="true"></i>exploring the world</span>.<br>
  Check out my
  <a class="pg-hobbies__link" href="{{ '/playlist-and-watchlist/' | relative_url }}">playlist &amp; watchlist</a>
  and my
  <a class="pg-hobbies__link" href="https://jerryplain.github.io/photography/">photography gallery</a>.
</p>
