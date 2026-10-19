<!-- session: a068d8cb-f85f-4ed0-a738-c7c23a48f6a9 -->

About @diagrams/rendered/chain-of-responsibility-BaseWorker.svg 



<pasted_content id="414d">
The diagram is correct, but for a slide the chain itself is hard to see. The order Archive → Sanity → Captions → Process → Publish only appears in a note at the bottom, and the workers are drawn in scrambled order (Captions, Process, Resque, Publish, …, Sanity, Archive). Before presenting:

Put the workers left to right in chain order, and draw dashed next (config) arrows between them. Then the audience sees the chain without reading a note.
Move Resque aside. Sitting among the workers, it looks like a link of the chain. It’s the queue that carries the requests.
</pasted_content id="414d">

