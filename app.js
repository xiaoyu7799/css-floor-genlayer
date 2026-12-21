import { $, wire } from "./network";
const original = $("css").value;
$("broken").onclick = () => {
  $("css").value = original + "\n.row > * + * { margin-left:16px; }";
};
$("reset").onclick = () => {
  $("css").value = original;
};
function render(r) {
  const out = $("result");
  out.replaceChildren();
  function line(tag, text) {
    const el = document.createElement(tag);
    el.textContent = text;
    out.append(el);
  }
  if (!r.rows) {
    line("h3", "No review loaded");
    line(
      "p",
      "Choose Public record for a live example, or sign a review. Leave the number blank for the latest result.",
    );
    return;
  }
  line("h3", r.status.replaceAll("_", " "));
  line(
    "p",
    "Revision " +
      r.revision +
      " · " +
      r.mode +
      (r.original ? " · previously " + r.original : ""),
  );
  line("pre", r.css);
  const flag = (x) => (x === null ? "unknown" : x ? "yes" : "no");
  for (const [i, b] of ["chrome", "firefox", "safari"].entries()) {
    const [start, m, c] = r.rows[b];
    line("b", b + " " + r.floors[i]);
    line(
      "p",
      "MDN " +
        flag(m) +
        " (from " +
        (start?.join(".") || "?") +
        ") · Can I Use " +
        flag(c),
    );
  }
}
render({});
wire(
  "review",
  () => {
    const floors = ["chrome", "firefox", "safari"].map(
      (b) => $(b).valueAsNumber,
    );
    if (floors.some((n) => !Number.isInteger(n) || n < 1 || n > 999))
      throw Error("Use major versions 1–999.");
    const css = $("css").value.trim();
    if (css.length < 10) throw Error("Enter a flex row CSS rule.");
    $("rev").value = "";
    return [css, JSON.stringify(floors)];
  },
  "latest",
  (owner, writing) => [owner, writing ? "" : $("rev").value],
  render,
);
