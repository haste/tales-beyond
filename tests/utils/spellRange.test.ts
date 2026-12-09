import { expect, test } from "bun:test";
import { parseSpellArea } from "~/utils/spellRange";

test("reads Fireball's sphere size from the spell detail field", () => {
  const field = document.createElement("div");
  field.className = "ddb-statblock-item ddb-statblock-item-range-area";
  field.innerHTML = `<div class="ddb-statblock-item-label">Range/Area</div>
    <div class="ddb-statblock-item-value">150 ft. <span class="aoe-size">(20 ft. <i class="i-aoe-sphere"></i>)</span></div>`;
  const original = field.innerHTML;
  expect(parseSpellArea(field)).toEqual({
    shape: "sphere",
    size: { value: 20, unit: "feet" },
  });
  expect(field.innerHTML).toBe(original);
});

const pageField = (html: string) => {
  const field = document.createElement("div");
  field.className = "ddb-statblock-item-value";
  field.innerHTML = html;
  return field;
};

test.each(["self", "touch", "sight", "special", "unlimited"] as const)(
  "skips range-only fields (%s)",
  (range) => {
    expect(parseSpellArea(pageField(range.toUpperCase()))).toBeUndefined();
  },
);

test.each([
  "cone",
  "cube",
  "cylinder",
  "emanation",
  "line",
  "sphere",
  "square",
] as const)("reads a %s from the spell-page icon class", (shape) => {
  const field = pageField(
    `<span class="aoe-size">(1,000 ft. <i class="i-aoe-${shape}"></i>)</span>`,
  );
  expect(parseSpellArea(field)).toEqual({
    shape,
    size: { value: 1000, unit: "feet" },
  });
});

test("requires the spell-page shape icon even when the area mentions a shape", () => {
  expect(
    parseSpellArea(
      pageField('Self <span class="aoe-size">(15 ft. cone)</span>'),
    ),
  ).toBeUndefined();
});

test.each([
  ["ct-spells-spell", "ct-spells-spell__range"],
  ["ddbc-combat-attack--spell", "ddbc-combat-attack__spell-range"],
])("reads the paired area note from a %s row", (rowClass, rangeClass) => {
  const row = document.createElement("div");
  row.className = rowClass;
  row.innerHTML = `<span class="${rangeClass}"><span class="${rangeClass}-value"><span class="styles_numberDisplay__test"><span>150</span><span class="styles_label__L8mZK styles_labelSignColor__Klmbs">ft.</span></span></span></span>
    <div class="ddbc-note-components">
      <span class="ddbc-note-components__component--tooltip">D: 1m</span>,
      <span class="ddbc-note-components__component--distance"><span class="styles_numberDisplay__test"><span>20</span><span class="styles_label__L8mZK styles_labelSignColor__Klmbs">ft.</span></span></span><span class="ddbc-note-components__component--aoe-icon"><svg class="ddbc-aoe-type-icon ddbc-aoe-type-icon--sphere"></svg></span>, V/S/M
    </div>`;
  expect(parseSpellArea(row)).toEqual({
    shape: "sphere",
    size: { value: 20, unit: "feet" },
  });
  row.querySelector(`.${rangeClass}`)?.remove();
  const notes = row.querySelector(".ddbc-note-components");
  expect(notes && parseSpellArea(notes)).toEqual({
    shape: "sphere",
    size: { value: 20, unit: "feet" },
  });
  row.querySelector(".ddbc-note-components__component--distance")?.remove();
  expect(parseSpellArea(row)).toBeUndefined();
  row.querySelector(".ddbc-note-components")?.remove();
  expect(parseSpellArea(row)).toBeUndefined();
});

test.each(["emanation", "square"] as const)(
  "reads a sidebar %s from its SVG class",
  (shape) => {
    const detail = document.createElement("div");
    detail.className = "ct-spell-detail";
    detail.innerHTML = `<div class="ct-spell-detail__properties" role="list">
    <div role="listitem"><p>Casting Time:</p><p>1 action</p></div>
    <div role="listitem" class="styles_item__8bGe2 styles_inline__ufQJr"><p>Range/Area:</p><p>Self/<span><span>10</span><span class="styles_label__L8mZK styles_labelSignColor__Klmbs">ft.</span></span><span class="ct-spell-detail__range-shape"><svg class="ct-spell-detail__range-icon ddbc-aoe-type-icon ddbc-aoe-type-icon--${shape}"></svg></span></p></div>
  </div>`;
    const item = detail.querySelector(
      ".styles_item__8bGe2.styles_inline__ufQJr",
    );
    expect(item && parseSpellArea(item)).toEqual(parseSpellArea(detail));
    expect(parseSpellArea(detail)).toEqual({
      shape,
      size: { value: 10, unit: "feet" },
    });
  },
);

test("uses the sidebar number display next to the area icon", () => {
  const item = document.createElement("div");
  item.innerHTML = `<p>Range/Area:</p><p><span><span>150</span><span class="styles_label__L8mZK styles_labelSignColor__Klmbs">ft.</span></span> / <span><span>20</span><span class="styles_label__L8mZK styles_labelSignColor__Klmbs">ft.</span></span><span class="ct-spell-detail__range-shape"><svg class="ddbc-aoe-type-icon ddbc-aoe-type-icon--sphere"><title>Area of effect</title></svg></span></p>`;
  expect(parseSpellArea(item)).toEqual({
    shape: "sphere",
    size: { value: 20, unit: "feet" },
  });
});

test("skips a sidebar with no area", () => {
  const detail = document.createElement("div");
  detail.className = "ct-spell-detail";
  detail.innerHTML = `<div class="ct-spell-detail__properties"><div role="listitem"><p>Casting Time:</p><p>1 minute</p></div><div role="listitem"><p>Range/Area:</p><p><span><span>1</span><span class="styles_label__L8mZK styles_labelSignColor__Klmbs">mile</span></span></p></div></div>`;
  expect(parseSpellArea(detail)).toBeUndefined();
});

test("reads an action sidebar area rendered in miles", () => {
  const item = document.createElement("div");
  item.innerHTML = `<span class="styles_numberDisplay__Rg1za"><span>2</span><span class="styles_label__L8mZK styles_labelSignColor__Klmbs">miles</span></span>
    <span class="styles_rangeShape__test"><svg class="ddbc-aoe-type-icon ddbc-aoe-type-icon--cone"></svg></span>`;
  expect(parseSpellArea(item)).toEqual({
    shape: "cone",
    size: { value: 2, unit: "miles" },
  });
});
