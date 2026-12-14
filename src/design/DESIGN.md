# Lantern

The design system for every Learn in Public roadmap (not the portfolio).

**The idea in one line:** the course is a town at night. Every lesson you can explain from memory lights a lantern. Lanterns dim as memory fades, and recalling the lesson relights them.

Everything else follows from that picture. See it live: open `design-system/index.html` through any static server (`?theme=light` for day, `?demo=1` for a town with lanterns lit).

## What a learner meets

| Moment | What they see | Element |
| --- | --- | --- |
| Opening a roadmap | The course as a trail of places. The walked part glows. Pip stands on the next stop and says what is next, or what needs relighting. | `<kr-world>` |
| Starting a lesson | Pip says: read this so you can explain it, I will ask at the end. | `<kr-guide class="kr-announce">` |
| Ending a lesson | Explain it back in your own words, say how sure you are, then see the key points and grade yourself. That lights the lantern. | `<kr-recall>` |
| Any day after | The lantern in the top bar shows how many lanterns have dimmed. One tap opens a short relight session (6 at most). | `<kr-lantern>` |
| Inside a simulation | The roadmap's local character reads the result to you and points at what to change. | `<kr-guide class="kr-host">` |
| A canvas on a phone | A note from Pip that this part needs a laptop or desktop, with a way back and a way to carry on. | `<kr-desktop-only>` |
| On a canvas | The dots moving along the wires are the local character. A dropped request is a red one. | `characterInner(name, { mini: true })` |

## The cast

One guide for the whole family, one local per roadmap. A local is always the thing that moves through that subject, so watching it is watching the idea.

| Who | Is | Lives in |
| --- | --- | --- |
| Pip | a firefly, the guide in every roadmap | everywhere |
| Boxy | an object with its fields inside | The Workshop (OOP) |
| Kit | a script with hands | Makers' Row (Python Projects) |
| Dot | a data point looking for its line | The Observatory (ML) |
| Tok | one token of text | The Library of Tokens (LLM) |
| Fetch | a retriever that brings back the right page | The Archive (RAG) |
| Relay | an agent passing work along | The Launch Yard (AI Engineering) |
| Hop | a packet crossing the network | Packet City (System Design) |
| Req | a request on its way to a server | The Post Office (Backend) |
| Tick | an order ticket moving down the pipeline | The QuickBite Kitchen (Data Engineering) |

Five moods, one switch: `idle`, `happy`, `think`, `oops`, `sleep`. Flat fills and one ink colour, so they hold at 18 px on a wire and at 120 px on a home page.

## Why it is built this way

Each rule below is tied to the finding it comes from. Where the evidence is thin, that is said.

1. **Recall before reveal.** Pulling an idea out of memory strengthens it more than reading it again (Roediger and Karpicke 2006; Rowland 2014 meta-analysis, g about 0.50). So a lesson does not end on a summary. It ends on a question, and the lesson's own "key takeaways" wait behind that question.
2. **Spacing on a fixed ladder: 1, 3, 7, 21, 60 days.** Spread-out review beats massed review (Cepeda et al. 2008). Expanding and equal schedules perform about the same, so the ladder is deliberately simple instead of a tuned algorithm. A miss moves a lantern down one rung.
3. **Confidence first, and confident mistakes go back to the start.** Errors made with high confidence are corrected best when they are caught at once (Butterfield and Metcalfe). The learner taps "Sure" or "Not sure" before seeing the answer; sure and wrong returns to the first rung.
4. **Explain it to someone.** Self-explanation and expecting to teach both improve learning (Bisra et al. 2018; Kobayashi). The prompt is "explain it the way you would to a friend who missed this lesson", not "did you understand?".
5. **Characters only where they do work.** Pedagogical agents help when they gesture, point and speak in the second person (Castro-Alonso et al. 2021; Li et al. 2024). Decoration beside prose hurts (the seductive-details effect, g about -0.33). So no mascot sits next to lesson text. A character appears to announce, to ask, to read a simulation result, or as the moving thing itself.
6. **The map is for finding your way, not for memory.** There is no good evidence that a map-shaped menu improves retention. It is here because it answers "where am I, what is next, what have I finished" at a glance. No memory claim is made for it.
7. **No streak loss, no leaderboards, no timers.** Loss-framed streaks drive opening the app, not learning, and punish a missed day. A dim lantern is information, never a penalty: nothing is lost, and one recall relights it.
8. **Short sessions.** A relight session stops at 6. The rest wait until tomorrow.

Honest limits: grading is self-reported, the schedule is a fixed ladder and not adaptive, and everything lives in the browser's local storage (key `kr:lantern:v1`), so it does not follow the learner to another device. The roadmaps share one origin on GitHub Pages, so one lantern count covers all of them.

## Look

- **Night first.** Deep indigo paper, because lanterns need a night. Day is warm paper: `<html data-theme="light">`.
- **Amber is memory.** `--glow` is used only for what the learner has lit. The one exception is the gradient word in each home page title, which ends in amber as the brand mark.
- **Violet is action.** `--accent` for links, primary buttons, focus.
- **Status colours stay status.** `--good`, `--warm`, `--hot`, `--bad`, `--info` are for simulation results only.
- **Type.** Fraunces for titles (`--display`), Inter for reading (`--font`), JetBrains Mono for code (`--mono`).
- **Shape.** Radii 10 / 14 / 20 px. Buttons have a 3 px lip and press down. Motion is small and stops under `prefers-reduced-motion`.

Tokens are in `design/tokens.css`. Old token names from the previous emerald theme still resolve, so existing app CSS keeps working.

## Files

This folder is a copy. The source is `design-system/design/` in the Learn in Public workspace; `design-system/sync.mjs` copies it into every app and `--check` fails on drift. Edit the source, run the sync, never edit a copy.

```
tokens.css      colours, type, shape (night and day)
base.css        shared primitives
lantern.css     the skin; load it last
characters.js   the cast as SVG strings
memory.js       the scheduler and storage (memory.test.mjs in the source checks it)
world.js        <kr-world> <kr-guide> <kr-recall> <kr-lantern> <kr-character>
roadmaps.js     the roadmap list, switcher and "next roadmap" cards
INTEGRATION.md  how to wire an app
```
