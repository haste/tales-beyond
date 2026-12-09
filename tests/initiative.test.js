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

test("initiative follows modifier changes on the original button", async () => {
  const sheet = document.createElement("div");
  sheet.innerHTML = mobileInitiative;
  const original = sheet.querySelector("button");
  processIntegratedDice(sheet, {});
  const sign = original.querySelector("[aria-label=plus]").firstChild;
  sign.data = "-";
  original.querySelector("span:last-child > span:last-child").textContent = "2";
  await Promise.resolve();

  const link = sheet.querySelector("[data-ts-dice]");
  expect(original.parentElement).toBeTruthy();
  expect(link.textContent).toBe("-2");
  expect(link.dataset.tsDice).toBe("1d20-2");
  expect(link.dataset.tsLabel).toBe("Initiative");

  original.remove();
  await Promise.resolve();
  expect(sheet.querySelector("[data-ts-dice]")).toBeNull();
});
