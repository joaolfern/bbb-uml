"""UserPromptSubmit hook: keep a clean, per-session prompt record.

See prompt_store.py for the layout. User inputs are stored verbatim as
<NN>_<stamp>.md; auto-generated traffic (subagent reports, task notifications)
goes to agents/<NN>_<stamp>_<kind>.md, where NN is the input being served.
Subagent reports get the agent type and the model the subagent actually ran on,
read from Claude Code's subagents/agent-<id>.meta.json.
"""
import json
import os
import re
import sys
from datetime import datetime

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from prompt_store import (UNTITLED, find_session_folder, input_count,  # noqa: E402
                          prompts_dir, subagent_meta, unique)

AUTO_PREFIXES = ("<agent-message", "<task-notification", "<system-reminder")

data = json.load(sys.stdin)
prompt = data.get("prompt", "")
session_id = data.get("session_id", "")
pdir = prompts_dir(data)
now = datetime.now()
stamp = now.strftime("%Y-%m-%d_%H-%M-%S")

folder = find_session_folder(pdir, session_id)
if folder is None:
    folder = unique(os.path.join(pdir, f"{now.strftime('%Y-%m-%d_%H-%M')}_{UNTITLED}"))
    os.makedirs(folder)
    with open(os.path.join(folder, "session.md"), "w", encoding="utf-8") as f:
        f.write(f"# {UNTITLED}\n\n- session: {session_id}\n- started: {stamp}\n")

header = f"<!-- session: {session_id} -->\n\n"

if prompt.lstrip().startswith(AUTO_PREFIXES):
    n = input_count(folder)
    m = re.search(r'<agent-message from="([^"]+)"', prompt)
    t = re.search(r"<task-id>([^<]+)</task-id>", prompt)
    if m:
        kind = f"report-{m.group(1)}"
        meta = subagent_meta(data, m.group(1))
        header = (f"<!-- session: {session_id} | agent-type: {meta.get('agentType', 'unknown')}"
                  f" | model: {meta.get('model', 'unknown')} -->\n\n")
    elif t:
        kind = f"notification-{t.group(1)}"
    else:
        kind = "auto"
    agents = os.path.join(folder, "agents")
    os.makedirs(agents, exist_ok=True)
    path = unique(os.path.join(agents, f"{n:02d}_{stamp}_{kind}"), ".md")
else:
    n = input_count(folder) + 1
    path = unique(os.path.join(folder, f"{n:02d}_{stamp}"), ".md")

with open(path, "w", encoding="utf-8") as f:
    f.write(f"{header}{prompt}\n")

sys.exit(0)
