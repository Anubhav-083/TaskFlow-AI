import {expect, test, type Route} from "@playwright/test";
import {randomUUID} from "node:crypto";

test("signed-in user manages a task and logs out", async ({page}) => {
  const {E2E_EMAIL: email, E2E_PASSWORD: password} = process.env;
  test.skip(!email || !password, "Set E2E_EMAIL and E2E_PASSWORD for the authenticated journey.");
  const suffix = randomUUID();
  const project = "E2E project " + suffix;
  const task = "E2E task " + suffix;
  const main = page.getByRole("main");
  const navigation = page.getByRole("navigation", {name: "Workspace"});

  await page.goto("/login");
  await page.getByLabel("Email address").fill(email!);
  await page.getByLabel("Password", {exact: true}).fill(password!);
  await page.getByRole("button", {name: "Log in", exact: true}).click();
  await expect(page).toHaveURL(/\/dashboard(?:\?|$)/, {timeout: 45_000});
  await navigation.getByRole("link", {name: "Projects", exact: true}).click();
  await main.getByRole("button", {name: "New project", exact: true}).click();
  const projectDialog = page.getByRole("dialog", {name: "New project"});
  await projectDialog.getByLabel("Project name").fill(project);
  await projectDialog.getByRole("button", {name: "Create project", exact: true}).click();
  await expect(projectDialog).toBeHidden();
  const projectLink = main.getByRole("link", {name: project, exact: true});
  await expect(projectLink).toBeVisible();

  try {
    await navigation.getByRole("link", {name: "Tasks", exact: true}).click();
    await main.getByRole("button", {name: "New task", exact: true}).click();
    const taskDialog = page.getByRole("dialog", {name: "New task"});
    await taskDialog.getByLabel("Task title").fill(task);
    await taskDialog.getByRole("combobox", {name: /^Project/}).selectOption({label: project});
    await taskDialog.getByRole("button", {name: "Create task", exact: true}).click();
    await expect(taskDialog).toBeHidden();
    const row = page.getByRole("row").filter({has: page.getByRole("button", {name: task, exact: true})});
    const checkbox = row.getByRole("checkbox");
    await expect(checkbox).not.toBeChecked();

    // Hold the server action so the first Completed badge proves the optimistic render.
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    const holdCompletion = async (route: Route) => {
      if (route.request().method() === "POST") await gate;
      await route.continue();
    };
    await page.route("**/dashboard**", holdCompletion);
    try {
      await checkbox.check();
      await expect(row.getByText("Completed", {exact: true})).toBeVisible();
    } finally {
      release();
    }
    await expect(page.getByText("Task moved to Completed.", {exact: true})).toBeVisible();
    await page.unroute("**/dashboard**", holdCompletion);
    await page.reload();
    await expect(checkbox).toBeChecked();

    await main.getByRole("button", {name: "Kanban", exact: true}).click();
    const card = page.getByRole("article").filter({has: page.getByRole("button", {name: task, exact: true})});
    await expect(card.getByRole("combobox")).toHaveValue("Completed");
    await main.getByRole("button", {name: "Table", exact: true}).click();
    await expect(row).toBeVisible();
    const status = main.getByRole("combobox", {name: "Status", exact: true});
    await status.selectOption("Todo");
    await expect(row).toHaveCount(0);
    await status.selectOption("Completed");
    await expect(row).toBeVisible();
  } finally {
    // Only delete the uniquely named project created by this run (its task cascades).
    await page.goto("/dashboard?view=projects");
    const tile = main.locator(".project-card").filter({has: page.getByRole("link", {name: project, exact: true})});
    await tile.getByLabel("Actions for " + project).click();
    await tile.getByRole("button", {name: "Delete", exact: true}).click();
    const confirm = page.getByRole("dialog", {name: "Delete project?"});
    await confirm.getByRole("button", {name: "Delete project", exact: true}).click();
    await expect(projectLink).toHaveCount(0);
  }

  await page.locator(".account-trigger").click();
  await page.getByRole("button", {name: "Log out"}).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);
});

test.describe("mobile navigation", () => {
  test.use({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true});

  test("opens the hamburger menu and navigates to tasks", async ({page}) => {
    await page.goto("/preview");
    await page.getByRole("button", {name: "Open menu"}).click();
    const menu = page.getByRole("dialog", {name: "Workspace navigation"});
    await expect(menu).toBeVisible();
    await menu.getByRole("link", {name: "Tasks", exact: true}).click();
    await expect(menu).not.toBeVisible();
    await expect(page.getByRole("heading", {name: "Tasks", exact: true, level: 1})).toBeVisible();
  });
});
