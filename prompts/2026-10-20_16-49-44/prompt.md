<!-- session: d3b5c152-ef9e-4583-9dfd-ae2eac5b8efd -->



<pasted_content id="d46a">
Add these two rules to the Diagram Output Standard in CLAUDE.md:
- Draw every client and participant the findings list. Omit classes only when there are more than 8 in one group; then title the group "N of M shown" and add a comment above it: ' omitted: <class> (<reason>), one per omitted class.
- A class's status (dormant, deprecated, rarely used, test-only) is not a reason to omit it. Status goes in the findings file.

Extend scripts/lint_puml.py to flag:
- a group title "N of M shown" where M <= 8;
- a group title "N of M shown" without exactly M - N "' omitted:" comments.

Then apply the rules to every diagram under diagrams/ and list each class you added back.
</pasted_content id="d46a">

