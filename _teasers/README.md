# Paper teaser animations

Sources of the looping teaser clips on the paper cards (Research on the home
page, /publications/). Each page is a deterministic animation: `seek(t)` draws
the frame for time `t`, so a headless browser can step through it frame by
frame. Open a page with `?play` to watch it live, or `?t=12.5` for one frame;
add `&theme=dark` for the night cut. The site shows the night cut (navy
ground) in both themes, since 2026-12-05; the day cut is kept here for previews
only. (research_card.liquid can still switch cuts by theme with `preview_dark`
and friends in papers.bib.)

| Page | Clip | Poster frame |
| --- | --- | --- |
| `surgagentgym.html` | `surgagentgym_teaser`, `-night` (36.0 s) | 1296 (21.6 s) |
| `swarmagentic.html` | `swarmagentic_teaser`, `-night` (31.6 s) | 540 (9.0 s) |
| `privacyevalclaw.html` | `privacyevalclaw_teaser`, `-night` (24.6 s) | 936 (15.6 s) |

Render and encode (headless Chrome with `--remote-debugging-port=9222`, Docker):

    python render.py surgagentgym.html frames frames_sag 60
    ./encode.sh surgagentgym_teaser frames_sag 1296
    Q=theme=dark python render.py surgagentgym.html frames frames_sagn 60
    ./encode.sh surgagentgym_teaser-night frames_sagn 1296

Render one clip at a time: two tabs capturing at once can corrupt a frame.

then copy the `-night` set (`out/<name>-night.mp4`, `-night-hd.mp4`, `-night.jpg`) to
`assets/img/publication_preview/`. The card URLs are content-hashed, so a
re-cut clip reaches returning visitors. Don't commit `frames_*/` or `out/`.

What the clips show, and where it comes from:

- SurgAgentGym: SurgKnowBench-Hard episodes as published in the VITAgent
  trajectory explorer (frames: Cholec80, CholecT50, Cataract-101, GraSP,
  MultiBypass140, HeiCo, AutoLaparo, CATARACTS; non-commercial research
  illustration), then the paper's Fig. 1 episode (Qwen3-VL-8B, Cholec80-CVS
  video59, 327-342 s) with its logged proposals, times and relevance scores,
  then real C2 trajectories per tile, then the results from the paper's poster
  page: the Stage I leaderboard (mean rank of the 17 MLLMs over 7 tasks) and
  Tab. 3 (each agent's change per task with tools), with the poster's findings
  and its knowledge-gap / epistemic-gap takeaway.
- SwarmAgentic: the update rule, PSO's Eq. 1 turning into SwarmAgentic's Eq. 3
  and Eq. 7, each term lit while it acts; the §6.3 / Fig. 2 TravelPlanner case
  (SR 0 → 11 → 22 → 33 %) with the App. E.1 updates, including the real failed
  edit behind F; the App. F.4 team; Table 2 (+261.8 % over ADAS). The fitness
  landscape and the particle paths are illustrative.
- PrivacyEvalClaw: the project site's Trajectory 01 (paper App. B.5), with the
  data subject and the VIN masked; Table 2 (kappa) and Table 1 (win rates).

Look: the homepage's night navy #10161e; by day a tinted gradient ground with
some texture rather than flat paper; Source Serif 4 for all text and numbers,
Source Code Pro for code; the story told in pictures, step by step, with no
overlapping labels, ending on the paper's results and takeaway. Keep the card's
top left (about x 26–256, y 26–70) free for the role pill. SurgAgentGym: a clinical
interface around a real surgical frame (the paper figure's ochre and the site
blue); retrieved evidence opens one card at a time and folds into a shelf.
SurgKnowBench's mosaic settles out of a slight tilt. SwarmAgentic: teams whose
agents are role tiles in a workflow, on a honey contour map of the search
space; the update rule docks under the swarm while the camera follows one team
through its three updates (swarm's best g → add the QA role, own best p* → add a
verification step, away from a failed edit F → the QA enforces the budget). PrivacyEvalClaw: Fig. 1's contrast on the real case,
a single-pass guard that says "safe" against the agent whose claw grabs tools,
sees the disagreement, reconciles it and reports a disclosure; then Table 2
(the paper figure's purple, blue and rose). `preview.html` plays all three live,
day and night, at card size (serve the folder, e.g. `python -m http.server`).
