const workspaceViews = {
  Overview: "overview",
  Projects: "projects",
  Tasks: "tasks",
  Calendar: "calendar",
  Analytics: "analytics",
  "AI assistant": "ai-assistant",
} as const;

export type View = keyof typeof workspaceViews;
export const viewNames = Object.keys(workspaceViews) as View[];

export function viewSlug(view: View) {
  return workspaceViews[view];
}

export function workspaceViewName(slug: string | null | undefined): View {
  return viewNames.find(view => viewSlug(view) === slug) ?? "Overview";
}
