<!-- session: 5cd720a8-d271-4063-82bd-e7234859d6c0 -->

/find-pattern-example factory-method

Goal: a better presented example, in the GoF form the professor showed in class: an abstract Creator declaring the factory method, and at least one ConcreteCreator subclass that overrides it to create a ConcreteProduct, with clients using the Product type. Keep the ValidationService row as it is (confirmed, parameterized form); do not remove it.

1. Verify screening rank 2 first (AbstractOutboundPipelineFactory.makeHandler, bbb-fsesl-client): is there a ConcreteCreator outside the example package that BBB uses in production? Is makeHandler declared by the ESL library itself or imposed by Netty? Record the result as a finding or a rejected candidate.
2. If rank 2 fails, screen the modules the first search skipped (bigbluebutton-html5, record-and-playback, bbb-graphql-middleware and any other non-JVM module) for the GoF form only, up to 8 new candidates, verified in rank order, stopping at the first confirmed one. Update the screening list.
3. If a GoF-form example is confirmed, make it the presented example (keep ValidationService as a finding with Presented = no):
   - diagram diagrams/design-patterns/factory-method-<ClassName>.puml in the professor's layout: abstract Creator top-left with the abstract factory method, ConcreteCreator(s) below it overriding the method, the Product hierarchy on the right, «create» from each ConcreteCreator to its ConcreteProduct, the client using the creator;
   - snippet and SonarGraph checklist, as for the other patterns.
4. If none is confirmed, keep ValidationService as presented and redraw its diagram in the same layout: Creator top-left, the Product hierarchy on the right including RequestWithChecksum and RequestWithSession, concrete products sampled as "N of 14 shown" with ' omitted: comments, «create» only to the shown ones.
5. Re-render, open the image, run the linter and citation check. Do not commit. Then remind me to run /audit-findings findings/factory-method.md in a fresh session.
