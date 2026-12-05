"""Shared helpers for the prompt-logging hooks.

Layout (one folder per Claude Code session):
  prompts/<YYYY-MM-DD_HH-MM>_<title>/          session folder (`_untitled` until titled)
    session.md                                 metadata: title, session id, models
    <NN>_<YYYY-MM-DD_HH-MM-SS>.md              user input NN, verbatim
    agents/<NN>_<YYYY-MM-DD_HH-MM-SS>_<kind>.md  traffic produced while serving input NN
"""
import json
import os
import re

UNTITLED = "untitled"
INPUT_RE = re.compile(r"^(\d{2,})_\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}(?:_\d+)?\.md$")


def prompts_dir(data):
    root = os.environ.get("CLAUDE_PROJECT_DIR", data.get("cwd", "."))
    path = os.path.join(root, "prompts")
    os.makedirs(path, exist_ok=True)
    return path


def find_session_folder(pdir, session_id):
    if not session_id:
        return None
    marker = f"session: {session_id}"
    for d in sorted(os.listdir(pdir), reverse=True):
        meta = os.path.join(pdir, d, "session.md")
        if os.path.isfile(meta):
            with open(meta, encoding="utf-8") as f:
                if marker in f.read():
                    return os.path.join(pdir, d)
    return None


def input_count(folder):
    nums = [int(m.group(1)) for f in os.listdir(folder) if (m := INPUT_RE.match(f))]
    return max(nums, default=0)


def unique(path, ext=""):
    candidate, n = path + ext, 1
    while os.path.exists(candidate):
        candidate = f"{path}_{n}{ext}"
        n += 1
    return candidate


def slugify(text, max_words=6, max_len=50):
    words = re.sub(r"[^a-z0-9]+", " ", text.lower()).split()[:max_words]
    return "-".join(words)[:max_len].strip("-") or UNTITLED


def subagents_dir(data):
    tp = data.get("transcript_path") or ""
    sid = data.get("session_id") or ""
    if not tp or not sid:
        return None
    return os.path.join(os.path.dirname(tp), sid, "subagents")


def subagent_meta(data, agent_id):
    d = subagents_dir(data)
    if not d:
        return {}
    path = os.path.join(d, f"agent-{agent_id}.meta.json")
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return {}
