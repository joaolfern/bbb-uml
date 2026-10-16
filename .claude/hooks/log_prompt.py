import json
import os
import sys
from datetime import datetime

data = json.load(sys.stdin)
prompt = data.get("prompt", "")
root = os.environ.get("CLAUDE_PROJECT_DIR", data.get("cwd", "."))
folder = os.path.join(root, "prompts")
os.makedirs(folder, exist_ok=True)

stamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
path = os.path.join(folder, f"{stamp}.md")
n = 1
while os.path.exists(path):
    path = os.path.join(folder, f"{stamp}_{n}.md")
    n += 1

with open(path, "w", encoding="utf-8") as f:
    f.write(f"<!-- session: {data.get('session_id', '')} -->\n\n{prompt}\n")

sys.exit(0)