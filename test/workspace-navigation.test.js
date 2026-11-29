import test from "node:test";
import assert from "node:assert/strict";
import { mountWorkspaceNavigation } from "../src/index.js";
import { marketDocument } from "./helpers.js";

function section(document, id, label) {
  const root = document.createElement("section");
  root.id = id;
  return { id, label, root };
}

test("workspace tabs expose an icon, visible label and accessible localized name", () => {
  const document = marketDocument();
  const navigation = mountWorkspaceNavigation({
    document,
    session: { role: "admin" },
    locale: "uk_UA",
    sections: [
      section(document, "market"),
      section(document, "listings"),
      section(document, "admin")
    ]
  });

  assert.equal(navigation.root.children.length, 3);
  const admin = navigation.root.children[2];
  assert.equal(admin.attributes["data-workspace"], "admin");
  assert.equal(admin.attributes["aria-label"], "Адміністрування");
  assert.equal(admin.children[0].className, "workspace-tab-icon");
  assert.equal(admin.children[0].attributes["aria-hidden"], "true");
  assert.equal(admin.children[0].attributes["data-workspace-icon"], "admin");
  assert.equal(admin.children[1].className, "workspace-tab-label");
  assert.equal(admin.children[1].textContent, "Адміністрування");
});

test("workspace tab keeps a custom label as its accessible name", () => {
  const document = marketDocument();
  const navigation = mountWorkspaceNavigation({
    document,
    session: { role: "client" },
    sections: [section(document, "market", "Store")]
  });

  const market = navigation.root.children[0];
  assert.equal(market.attributes["aria-label"], "Store");
  assert.equal(market.children[1].textContent, "Store");
});

test("centered navigation orders permitted tabs around Home and restores an available tab", () => {
  for (const [role, order, saved, active] of [
    ["client", ["market", "trading"], "admin", "market"],
    ["broker", ["trading", "market", "listings"], "trading", "trading"],
    ["admin", ["trading", "market", "listings", "admin"], null, "market"]
  ]) {
    const document = marketDocument();
    const changes = [];
    const sections = ["market", "trading", "listings", "admin"].map((id) => section(document, id));
    const navigation = mountWorkspaceNavigation({
      document, session: { role }, sections, initialSection: saved, centerHome: true,
      onSelectionChange: (id) => changes.push(id)
    });

    assert.deepEqual(navigation.sections(), order);
    assert.equal(navigation.root.attributes["data-workspace-layout"], "center-home");
    assert.equal(navigation.activeSection(), active);
    assert.deepEqual(changes, []);
    navigation.root.children.at(-1).dispatch("click");
    assert.deepEqual(changes, [order.at(-1)]);
  }
});

test("centered navigation hides the tab bar when only Home is permitted and mounted", () => {
  const document = marketDocument();
  const home = section(document, "market");
  const navigation = mountWorkspaceNavigation({
    document, session: { role: "client" }, centerHome: true,
    sections: [home, section(document, "admin")]
  });

  assert.equal(navigation.root.hidden, true);
  assert.equal(home.root.hidden, false);
});

test("a failing selection callback does not stop the tab switch or its feedback", () => {
  const document = marketDocument();
  let feedback = 0;
  const navigation = mountWorkspaceNavigation({
    document, session: { role: "broker" }, centerHome: true,
    sections: ["market", "trading", "listings"].map((id) => section(document, id)),
    onSelectionChange: () => { throw new Error("storage is blocked"); },
    selectionFeedback: () => { feedback += 1; }
  });

  navigation.root.children.at(-1).dispatch("click");

  assert.equal(navigation.activeSection(), "listings");
  assert.equal(feedback, 1);
});

test("a single permitted tab that is not Home keeps the tab bar visible", () => {
  const document = marketDocument();
  const navigation = mountWorkspaceNavigation({
    document, session: { role: "broker" }, centerHome: true,
    sections: [section(document, "trading")]
  });

  assert.equal(navigation.root.hidden, false);
});
