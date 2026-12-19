import { $, wire } from "./network";
const browsers = ["chrome", "firefox", "safari"];
const names = [
  "gap.flex_context",
  "aspect-ratio",
  "container-type",
  "text-wrap",
  "accent-color",
];
for (const name of names) {
  const label = document.createElement("label");
  const box = document.createElement("input");
  box.type = "checkbox";
  box.value = name;
  box.checked = name === names[0];
  label.append(box, name === names[0] ? "gap · flex layout" : name);
  $("list").append(label);
}
function selection() {
  const list = Array.from(
    document.querySelectorAll(":checked"),
    (x) => x.value,
  );
  if (!list.length || list.length > 3)
    throw Error("Select one to three features");
  return list.sort().join(",");
}
function render(r) {
  const out = $("result");
  out.replaceChildren();
  function line(tag, text) {
    const el = document.createElement(tag);
    el.textContent = text;
    out.append(el);
  }
  if (!r.matrix) {
    line("h3", "Awaiting a review");
    line(
      "p",
      "Load a saved manifest or sign a new audit. This panel shows the last retrieved record.",
    );
    return;
  }
  line("h3", r.ready ? "Floor cleared" : "Keep fallback");
  line(
    "p",
    "Revision " +
      r.revision +
      " · Chrome / Firefox / Safari · " +
      r.floors.join(" / "),
  );
  for (const [name, row] of Object.entries(r.matrix)) {
    line("b", name);
    line(
      "p",
      row.map((v) => (v ? v.join(".") : "?")).join(" / ") +
        " — " +
        (r.fallback[name]?.join(", ") || "clear"),
    );
  }
  if (r.previous)
    line(
      "p",
      "Previous fallback set · " +
        (Object.keys(r.previous).join(", ") || "empty"),
    );
}
render({});
wire(
  "review",
  () => {
    const floors = browsers.map((b) => $(b).valueAsNumber);
    if (floors.some((n) => !Number.isInteger(n) || n < 1 || n > 999))
      throw Error("Use whole major versions from 1 to 999");
    return [selection(), JSON.stringify(floors)];
  },
  "latest",
  (u) => [u, selection()],
  render,
);
