const shapes = [
  "cone",
  "cube",
  "cylinder",
  "emanation",
  "line",
  "sphere",
  "square",
] as const;

export type SpellArea = {
  shape: (typeof shapes)[number];
  size: { value: number; unit: "feet" | "miles" };
};

const readArea = (
  icon: Element | null,
  amount = "",
  unit = "",
): SpellArea | undefined => {
  const shape = shapes.find(
    (shape) =>
      icon?.classList.contains(`i-aoe-${shape}`) ||
      icon?.classList.contains(`ddbc-aoe-type-icon--${shape}`),
  );
  const value = Number(amount.replaceAll(",", ""));

  if (!(shape && Number.isFinite(value)) || value <= 0) {
    return;
  }

  switch (unit.trim().toLowerCase()) {
    case "foot":
    case "feet":
    case "ft.":
      return { shape, size: { value, unit: "feet" } };

    case "mile":
    case "miles":
    case "mi.":
      return { shape, size: { value, unit: "miles" } };
  }
};

export const parseSpellArea = (field: Element): SpellArea | undefined => {
  const pageArea = field.querySelector(".aoe-size");
  if (pageArea) {
    // The spell page prints "(20 ft. " immediately before the icon.
    const label = pageArea.firstChild?.textContent ?? "";
    const [amount, unit] = label.replace("(", "").trim().split(/\s+/);
    return readArea(pageArea.querySelector("i"), amount, unit);
  }

  const icon = field.querySelector(".ddbc-aoe-type-icon");
  const distance = icon?.parentElement?.previousElementSibling;
  const unit = distance?.querySelector('[class^="styles_label__"]');
  if (unit) {
    return readArea(
      icon,
      unit.previousElementSibling?.textContent,
      unit.textContent,
    );
  }
};
