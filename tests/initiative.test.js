import { expect, test } from "bun:test";
import { processIntegratedDice } from "~/characters";
import mobileInitiative from "./fixtures/character-sheet/v1.76.0/on-initiative-mobile.html" with {
  type: "text",
};

test("mobile initiative keeps its label across an advantage marker", () => {
  const sheet = document.createElement("div");
  sheet.innerHTML = mobileInitiative;

  sheet
    .querySelector("section")
    .firstElementChild.insertAdjacentHTML(
      "afterend",
      '<span aria-label="Has advantage on initiative"></span>',
    );
  processIntegratedDice(sheet, {});

  expect(sheet.querySelector("button").dataset.tsLabel).toBe("Initiative");
});
