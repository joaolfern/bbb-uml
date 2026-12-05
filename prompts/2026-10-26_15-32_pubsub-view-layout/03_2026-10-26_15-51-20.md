<!-- session: ea8c69e1-311c-42e6-9613-ce528d26b304 -->

Fix the layout of diagrams/architecture/view-system-pubsub.puml. Layout only: do not add, remove, rename or merge any element or arrow, and do not change any label or evidence comment.

Goals: no arrow overlapping another arrow along its length, no label sitting on an arrow or another label, as few crossings as possible, a shape close to 16:9.

Techniques you may use: reorder declarations; order the channels inside Redis so each channel sits next to its publishers and subscribers (e.g. all to-/from-akka-apps channels together, voice and sfu pairs next to akka-apps/akka-fsesl, exportJobs and the hashes near export-annotations and record-and-playback); group related components with `together`; hidden layout edges (marked "layout only"); per-arrow direction hints; nodesep/ranksep; label positions. Try a few variants and keep the best one.

Then:
- prove nothing changed semantically: compare the (source, target, label) set of every arrow and the element list with HEAD, and report any difference;
- delete view-system-pubsub-slide.puml and its SVG, and remove its mentions from findings/architecture.md and the Diagram Index;
- re-render, open the image, run the overlap checker, the linter and the citation check.
Show me the result before and after (crossings and overlaps counted).
