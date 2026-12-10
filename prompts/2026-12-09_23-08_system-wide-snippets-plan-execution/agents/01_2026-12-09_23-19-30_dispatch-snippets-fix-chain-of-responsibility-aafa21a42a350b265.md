- agent-type: general-purpose (same agent, continued with SendMessage)
- model: opus (actual: claude-opus-5-5)
- effort: not set
- account: 2
- plan: plans/2026-12-09-system-wide-snippets.md, step 3 (follow-up fix)

---

Follow-up fix on your CoR tier-1 snippets: some participants drawn in the .puml are not named in the snippet. Plan rule (step 3): every participant drawn in the .puml must have a part OR be named in a part's description line. Add the missing names to the matching part's description line (check each against the .puml; ignore parse artifacts):
- chain-of-responsibility-ApolloLink: NextLink
- chain-of-responsibility-ExpressApp: startExpressApp (express/index), Application, raw(), NextFunction
Edit only these files, re-run `python3 scripts/check_snippets.py` on them (0 errors), and report briefly.
