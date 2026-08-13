import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const card = {
  id: "11111111-1111-4111-8111-111111111111", oracleId: null, name: "Negate", printedName: "Negar", manaCost: "{1}{U}", typeLine: "Instant", colors: ["U"], colorIdentity: ["U"], setCode: "TST", setName: "Teste", collectorNumber: "1", releasedAt: "2026-01-01", language: "pt", image: null, cardFaces: [],
};

test("home preserva a hierarquia e navegação principal", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Descubra cartas");
  await expect(page.getByText("Conhecimento. Estratégia. Vitória.")).toBeVisible();
  await page.getByLabel("Buscar cartas").fill("Negar");
  await page.getByRole("button", { name: "Buscar cartas" }).click();
  await expect(page).toHaveURL(/\/cartas\?q=Negar/);
});

test("pesquisa, adiciona carta e abre o construtor", async ({ page }) => {
  await page.route("**/api/cards/search**", (route) => route.fulfill({ json: { items: [card], page: 1, hasMore: false, total: 1, nextPage: null } }));
  await page.goto("/cartas?q=Negar");
  await expect(page.getByText("1 cartas encontradas")).toBeVisible();
  await page.getByRole("button", { name: "Adicionar Negar ao deck em construção" }).click();
  await expect(page.getByLabel("Deck em construção")).toContainText("Negar");
  await page.getByRole("link", { name: "Continuar no construtor" }).click();
  await expect(page.getByRole("heading", { name: "Transforme a ideia em lista." })).toBeVisible();
  await expect(page.getByText("Negar")).toBeVisible();
});

test("home não apresenta violações críticas automatizadas", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
  expect(results.violations.filter((violation) => violation.impact === "critical")).toEqual([]);
});

test("regressão visual da home", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveScreenshot("home.png", { fullPage: true, animations: "disabled" });
});
