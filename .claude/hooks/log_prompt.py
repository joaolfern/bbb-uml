"""UserPromptSubmit hook: keep a clean, per-input prompt record.

Layout:
  prompts/<YYYY-MM-DD_HH-MM-SS>/prompt.md        one folder per user input
  prompts/<YYYY-MM-DD_HH-MM-SS>/agents/<file>.md  auto-generated traffic
                                                 (subagent reports, task
                                                 notifications) received
                                                 while serving that input
"""
import json
import os
import re
import sys
from datetime import datetime

AUTO_PREFIXES = ("<agent-message", "<task-notification", "<system-reminder")


def unique(path, ext=""):
    candidate, n = path + ext, 1
    while os.path.exists(candidate):
        candidate = f"{path}_{n}{ext}"
        n += 1
    return candidate


def current_input_folder(prompts_dir, session_id):
    """Latest input folder of this session; else latest input folder overall."""
    folders = sorted(
        d for d in os.listdir(prompts_dir)
        if os.path.isfile(os.path.join(prompts_dir, d, "prompt.md"))
    )
    for d in reversed(folders):
        with open(os.path.join(prompts_dir, d, "prompt.md"), encoding="utf-8") as f:
            if f"session: {session_id}" in f.readline():
                return os.path.join(prompts_dir, d)
    if folders:
        return os.path.join(prompts_dir, folders[-1])
    return None


def auto_name(prompt):
    m = re.search(r'<agent-message from="([^"]+)"', prompt)
    if m:
        return f"report-{m.group(1)}"
    m = re.search(r"<task-id>([^<]+)</task-id>", prompt)
    if m:
        return f"notification-{m.group(1)}"
    return "auto"


data = json.load(sys.stdin)
prompt = data.get("prompt", "")
session_id = data.get("session_id", "")
root = os.environ.get("CLAUDE_PROJECT_DIR", data.get("cwd", "."))
prompts_dir = os.path.join(root, "prompts")
os.makedirs(prompts_dir, exist_ok=True)

stamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
header = f"<!-- session: {session_id} -->\n\n"

if prompt.lstrip().startswith(AUTO_PREFIXES):
    parent = current_input_folder(prompts_dir, session_id) or os.path.join(prompts_dir, "_unassigned")
    agents_dir = os.path.join(parent, "agents")
    os.makedirs(agents_dir, exist_ok=True)
    path = unique(os.path.join(agents_dir, f"{stamp}_{auto_name(prompt)}"), ".md")
else:
    folder = unique(os.path.join(prompts_dir, stamp))
    os.makedirs(folder)
    path = os.path.join(folder, "prompt.md")

with open(path, "w", encoding="utf-8") as f:
    f.write(f"{header}{prompt}\n")

sys.exit(0)
