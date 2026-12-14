# Debate Duel
Local: `npm install && npm run build && npm start`, then open http://localhost:3000 in two tabs.

## Deploy on Render
1. Push this folder to a GitHub repo.
2. Render: New > Web Service > pick the repo. Runtime: Node.
3. Build command: `npm install && npm run build`. Start command: `npm start`.
4. Optional: add `ANTHROPIC_API_KEY` under Environment so an AI judges unlisted answers (billed to your API account). `JUDGE_MODEL` overrides the model.

Check the build log: each category prints its answer count, or "skipped" if Wikidata failed (redeploy to retry).
Rooms live in memory, so run a single instance. A restart or dropped connection ends the match.

## Credits
Includes data from the Krillion Daily Dive Dataset by KrillionHQ (https://github.com/StruggleYang/krillion-dataset), CC BY 4.0, converted to 1-5 star ratings. Not affiliated with Krillion.
