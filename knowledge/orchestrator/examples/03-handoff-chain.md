# A hand-off chain, routed through the orchestrator
Experts can't spawn agents; they end with `Hand-off:` and you brief the next one.

1. **wasm-expert** replies: "Worker now restarts after a 20 s timeout. Test: worker-timeout PASS. Hand-off: ux-designer-apple-hig — wording for the 'Taking longer than usual' state."
2. **You** check the Done-when yourself (`node tests/worker-timeout.js | tail -n 5`), commit, then brief Wren in ≤10 lines: the state, where it shows (scan screen), the limit (≤8 words, one action button).
3. **Wren** replies with copy + "Hand-off: ui-designer-apple-liquid-glass — no change needed, uses existing toast style." You **drop** that hand-off: nothing to do, so no agent is spawned (cost rule).
4. The copy depended on the state existing, so the two ran in sequence, not in one wave.

What good looks like: every step has a check you ran, one commit per verified step, and no agent is spawned for a no-op.
