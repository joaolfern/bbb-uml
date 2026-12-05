"""Stop hook: title the session folder and record the models used.

- Title: while the folder name ends in `_untitled`, read Claude Code's own
  session title (the last `ai-title` record of the transcript), slugify it and
  rename the folder once. A folder renamed by hand is never touched again.
- Models: rewrite the `## Models` section of session.md with the models of the
  main session (assistant messages in the transcript) and of every subagent
  (subagents/agent-<id>.meta.json).
"""
import glob
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from prompt_store import (UNTITLED, find_session_folder, prompts_dir,  # noqa: E402
                          slugify, subagents_dir, unique)

data = json.load(sys.stdin)
pdir = prompts_dir(data)
folder = find_session_folder(pdir, data.get("session_id", ""))
if folder is None:
    sys.exit(0)

title, main_models = None, []
try:
    with open(data.get("transcript_path", ""), encoding="utf-8") as f:
        for line in f:
            try:
                rec = json.loads(line)
            except ValueError:
                continue
            if rec.get("type") == "ai-title" and rec.get("aiTitle"):
                title = rec["aiTitle"]
            msg = rec.get("message")
            if rec.get("type") == "assistant" and isinstance(msg, dict):
                model = msg.get("model")
                if model and not model.startswith("<") and model not in main_models:
                    main_models.append(model)
except OSError:
    pass

meta_path = os.path.join(folder, "session.md")
with open(meta_path, encoding="utf-8") as f:
    text = f.read()

if title and os.path.basename(folder).endswith(f"_{UNTITLED}"):
    base = os.path.basename(folder)[: -len(UNTITLED)] + slugify(title)
    new_folder = unique(os.path.join(pdir, base))
    os.rename(folder, new_folder)
    folder, meta_path = new_folder, os.path.join(new_folder, "session.md")
    text = re.sub(r"\A# .*", f"# {title}", text, count=1)

agents = []
sdir = subagents_dir(data)
if sdir:
    for p in sorted(glob.glob(os.path.join(sdir, "agent-*.meta.json"))):
        try:
            with open(p, encoding="utf-8") as f:
                m = json.load(f)
        except (OSError, ValueError):
            continue
        aid = os.path.basename(p)[len("agent-"):-len(".meta.json")]
        agents.append(f"- agent {aid} ({m.get('agentType', '?')}, \"{m.get('description', '')}\"): "
                      f"{m.get('model', 'unknown')}")

section = "## Models\n\n- main session: " + (", ".join(main_models) or "unknown") + "\n"
section += "".join(a + "\n" for a in agents)
text = re.sub(r"\n## Models\n.*\Z", "", text, flags=re.S).rstrip("\n") + "\n\n" + section
with open(meta_path, "w", encoding="utf-8") as f:
    f.write(text)

sys.exit(0)
