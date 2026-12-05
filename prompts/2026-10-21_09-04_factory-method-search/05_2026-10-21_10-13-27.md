<!-- session: 5cd720a8-d271-4063-82bd-e7234859d6c0 -->

2. Signatures: keep every return type; keep a parameter only when it matters to the pattern (here apiCall : ApiCall, which selects the product); replace the rest with "...". Result: +validate(...) : Map<String, String>, -initializeRequest(apiCall : ApiCall, ...) : Request. Add this as a general rule to the Diagram Output Standard in CLAUDE.md.
