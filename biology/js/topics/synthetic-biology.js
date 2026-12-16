// STUB
// Placeholder written by the framework builder so the page runs; the topic author replaces this whole file.
import { stage2d, C, text } from "../kit.js";
const L = (n) => ({
  big: "Placeholder big idea for Systems & synthetic biology at the " + n + " level.",
  body: ["This topic is still being written. The text you see here is a placeholder so the world can be tested.", "A second paragraph of placeholder text, long enough to check how the reading column wraps lines of prose at different widths on a phone and on a laptop."],
  words: [["placeholder", "a stand-in until the real text arrives"], ["stub", "a temporary file"]],
  quiz: [
    { q: "Is this a placeholder question?", options: ["No", "Yes", "Maybe"], answer: 1, why: "It is a placeholder." },
    { q: "Will the real topic replace this?", options: ["Yes", "No", "Never"], answer: 0, why: "The topic author owns this file." },
  ],
  ...(n === "frontier" ? { open: ["Placeholder open question one?", "Placeholder open question two?"] } : {}),
});
export default {
  id: "synthetic-biology", title: "Systems & synthetic biology", station: "cell",
  hook: "Placeholder hook for Systems & synthetic biology, waiting for its author.",
  analogy: "Placeholder analogy. Imagine a scaffold around a building that is still going up.",
  model: { title: "Placeholder model", try: "Move your pointer over the model." },
  levels: { explorer: L("explorer"), builder: L("builder"), scholar: L("scholar"), frontier: L("frontier") },
  sources: [["OpenStax Biology 2e", "https://openstax.org/books/biology-2e/pages/1-introduction"]],
  visual(host) {
    return stage2d(host, api => {
      const r = api.ui.readout(); r.textContent = "Placeholder model for Systems & synthetic biology.";
      return t => { const { ctx, w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.arc(w / 2, h / 2, 40 + 10 * Math.sin(t * 2), 0, 7); ctx.fill();
        text(ctx, "Systems & synthetic biology (stub)", w / 2, h / 2 + 80, { align: "center", size: 16 }); };
    });
  },
};
