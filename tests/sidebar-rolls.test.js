import { expect, test } from "bun:test";
import { hijackSidebar } from "~/characters";

test("sidebar rolls follow changes to the sheet's original dice nodes", async () => {
  const pane = document.createElement("div");
  pane.className = "ct-sidebar__portal";
  pane.innerHTML = `
    <h1 class="ct-sidebar__heading">Cure Wounds</h1>
    <span class="ct-spell-caster__modifier-amount"></span>
    <div class="ct-reset-pane__hitdie-manager-dice"><button>1d10</button></div>
  `;
  const amount = pane.querySelector(".ct-spell-caster__modifier-amount");
  const healing = document.createTextNode("1d8+2");
  amount.append("Regain ", healing, " Hit Points");
  const hitDice = pane.querySelector("button").firstChild;
  document.body.append(pane);
  try {
    hijackSidebar();
    const rolls = () =>
      [...pane.querySelectorAll("[data-ts-dice]")].map(
        (button) => button.dataset.tsDice,
      );
    expect(rolls()).toEqual(["1d8+2", "1d10"]);

    const initial = amount.previousElementSibling;
    pane.append(document.createElement("hr"));
    await Promise.resolve();
    expect(amount.previousElementSibling).toBe(initial);

    pane.querySelector("h1").textContent = "Healing";
    await Promise.resolve();
    expect(
      amount.previousElementSibling.querySelector("button").dataset.tsLabel,
    ).toBe("Healing");

    healing.data = "2d8+2";
    hitDice.data = "2d10";
    await Promise.resolve();
    expect(rolls()).toEqual(["2d8+2", "2d10"]);
    const display = amount.previousElementSibling;
    expect(display.firstChild.textContent).toBe("Regain ");
    expect(display.querySelector("button").innerText).toBe("2d8+2");
    expect(display.lastChild.textContent).toBe(" Hit Points");

    amount.remove();
    await Promise.resolve();
    expect(rolls()).toEqual(["2d10"]);
  } finally {
    pane.remove();
  }
});
