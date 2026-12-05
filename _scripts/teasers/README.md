# Paper teaser animations

Sources of the looping teaser clips on the paper cards (Research on the home
page, /publications/). Each page is a deterministic animation: `seek(t)` draws
the frame for time `t`, so a headless browser can step through it frame by
frame. Open a page with `?play` to watch it live, or `?t=12.5` for one frame;
add `&theme=dark` for the night cut. Each clip is cut twice, on the homepage's
day paper and on its night navy, and the card shows the one that matches the
page (`preview_dark` and friends in papers.bib).

| Page | Clip | Poster frame |
| --- | --- | --- |
| `surgagentgym.html` | `surgagentgym_teaser`, `-night` (27.0 s) | 21.6 s (cut from the HD clip) |
| `swarmagentic.html` | `swarmagentic_teaser`, `-night` (30.4 s) | 1536 (25.6 s) |
| `privacyevalclaw.html` | `privacyevalclaw_teaser`, `-night` (24.6 s) | 936 (15.6 s) |

Render and encode (headless Chrome with `--remote-debugging-port=9222`, Docker):

    python render.py surgagentgym.html frames frames_sag 60
    ./encode.sh surgagentgym_teaser frames_sag 1260
    Q=theme=dark python render.py surgagentgym.html frames frames_sagn 60
    ./encode.sh surgagentgym_teaser-night frames_sagn 1260

Render one clip at a time: two tabs capturing at once can corrupt a frame.

then copy `out/<name>.mp4`, `<name>-hd.mp4` and `<name>.jpg` (and the `-night` set) to
`assets/img/publication_preview/`. The card URLs are content-hashed, so a
re-cut clip reaches returning visitors. Don't commit `frames_*/` or `out/`.

What the clips show, and where it comes from:

- SurgAgentGym: SurgKnowBench-Hard episodes as published in the VITAgent
  trajectory explorer (frames: Cholec80, CholecT50, Cataract-101, GraSP,
  MultiBypass140, HeiCo, AutoLaparo, CATARACTS; non-commercial research
  illustration), then the paper's Fig. 1 episode (Qwen3-VL-8B, Cholec80-CVS
  video59, 327-342 s) with its logged proposals, times and relevance scores,
  then real C2 trajectories per tile.
- SwarmAgentic: Fig. 1 update (failure-driven, personal-best, global-best),
  the Fig. 2 TravelPlanner curve and its annotations, the App. F.4 team, and
  Table 2 (+261.8 % over ADAS). Particle positions are illustrative.
- PrivacyEvalClaw: the project site's Trajectory 01 (paper App. B.5), with the
  data subject and the VIN masked; Table 2 (kappa) and Table 1 (win rates).

Look: the homepage's own tokens (paper #f4f7fa / night #10161e, Source Serif 4
for all text and numbers, Source Code Pro for code), and the story told in
pictures, step by step, with no overlapping labels. SurgAgentGym: a clinical
interface around a real surgical frame (the paper figure's ochre and the site
blue); retrieved evidence opens one card at a time and folds into a shelf.
SwarmAgentic: team cards whose agents are role tiles in a workflow, a swarm that
shares what works, then a close-up of one team's three updates from App. E.1
(swarm's best g → add the QA role, own best p* → add a verification step, a
past failure F → modify the QA policy), each with its force, operator and
Fig. 2 annotation (honey). PrivacyEvalClaw: Fig. 1's contrast on the real case,
a single-pass guard that says "safe" against the agent whose claw grabs tools,
sees the disagreement, reconciles it and reports a disclosure; then Table 2
(the paper figure's purple, blue and rose). `preview.html` plays all three live,
day and night, at card size (serve the folder, e.g. `python -m http.server`).
