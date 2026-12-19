# Tone tree (vault-style)

How the gift finder decides whether a visitor gets a warm, sacred, funny or quick voice.
Each file is one small branch, so an agent reads only the branch it is changing and it fits any model's context window.

Walk: `element/` (slow, stable trait from the Soul Signature or a guess) -> `center/` (the imbalances in the reading)
-> `moment/` (how they are right now: time of day, click pace, dwell) -> sum the tone weights -> add learned weights
(from share / buy / bounce feedback) -> pick the top leaf in `leaf/` (10% of visits try the runner-up, so the tree keeps learning).

Rules for agents: add or edit one branch file at a time, keep weights between -3 and 3, never delete a leaf,
log every change in the AI-CHANGE-LOG sheet, then run `node tools/build-tree.mjs` (the deploy does this too).
Visitor-facing words use elemental names only (Wind, Fire, Earth...), never Ayurvedic terms.
