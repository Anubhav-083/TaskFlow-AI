import {Button, Card, EmptyState, Input, Select} from "@/components/ui/primitives";
import {sortTasks, type SortKey} from "@/lib/task-presentation";
import {priorities, statuses, type Project, type Task} from "@/lib/tasks";
import {ListTodo, Search, SlidersHorizontal, X} from "lucide-react";
import type {RefObject} from "react";
import {TaskBoard} from "./task-board";
import type {Editor} from "./workspace-editor";
import type {ChangeStatus, CreateButton} from "./workspace-shared";
import {WorkspaceTaskCards} from "./workspace-task-cards";
import {WorkspaceTaskTable} from "./workspace-task-table";

type Props = {
  projects: Project[];
  tasks: Task[];
  names: Map<string, string>;
  today: string;
  detailId?: string;
  phone: boolean;
  params: URLSearchParams;
  update: (values: Record<string, string>) => void;
  searchField: RefObject<HTMLInputElement | null>;
  filtersOpen: boolean;
  setFiltersOpen: (open: boolean) => void;
  newButton: CreateButton;
  setEditor: (editor: Editor) => void;
  changeStatus: ChangeStatus;
  clearFilters: () => void;
};

const layouts = [{label: "Table", value: "table"}, {label: "Kanban", value: "board"}] as const;

export function WorkspaceTasks({
  projects, tasks, names, today, detailId, phone, params, update,
  searchField, filtersOpen, setFiltersOpen, newButton, setEditor, changeStatus, clearFilters,
}: Props) {
  const layout = params.get("layout") === "board" ? "board" : "table";
  const sort = params.get("sort");
  const sortKey: SortKey = sort === "priority" || sort === "deadline" ? sort : "title";
  const descending = params.get("dir") === "desc";
  function toggleSort(key: SortKey) {
    update({sort: key, dir: key === sortKey && !descending ? "desc" : "asc"});
  }

  const query = params.get("q") ?? "";
  const status = params.get("status") ?? "";
  const priority = params.get("priority") ?? "";
  const project = detailId ?? params.get("project") ?? "";
  const chips = [
    {key: "status", label: status},
    {key: "priority", label: priority && priority + " priority"},
    {key: "project", label: !detailId && projects.find(item => item.id === project)?.name},
  ].filter(chip => chip.label);
  const filtered = sortTasks(tasks.filter(task =>
    (!status || task.status === status) &&
    (!priority || task.priority === priority) &&
    (!project || task.project_id === project) &&
    (task.title + " " + (names.get(task.project_id) ?? "")).toLowerCase().includes(query.trim().toLowerCase())
  ), sortKey, descending);
  const rowProps = {rows: filtered, names, today, sortKey, descending, toggleSort, changeStatus, setEditor};

  function resetSearch() {
    clearFilters();
    searchField.current?.focus();
  }

  return (
    <div className="task-workspace">
      <div className="task-toolbar">
        <div className="task-filter-area">
          <label className="task-search">
            <span className="sr-only">Search tasks</span>
            <Search size={16} aria-hidden="true"/>
            <Input ref={searchField} aria-keyshortcuts="/" type="search" placeholder="Search tasks"
              value={query} onChange={event => update({q: event.target.value})}/>
          </label>
          <Button variant="secondary" className="task-filter-toggle" aria-expanded={filtersOpen}
            aria-controls="task-filters" onClick={() => setFiltersOpen(!filtersOpen)}>
            <SlidersHorizontal size={16} aria-hidden="true"/>
            Filters ({chips.length})
          </Button>
          <div id="task-filters" className={"task-filters" + (filtersOpen ? " expanded" : "")}>
            <label>
              <span className="sr-only">Status</span>
              <Select value={status} onChange={event => update({status: event.target.value})}>
                <option value="">All statuses</option>
                {statuses.map(value => <option key={value}>{value}</option>)}
              </Select>
            </label>
            <label>
              <span className="sr-only">Priority</span>
              <Select value={priority} onChange={event => update({priority: event.target.value})}>
                <option value="">All priorities</option>
                {priorities.map(value => <option key={value}>{value}</option>)}
              </Select>
            </label>
            {!detailId && <label>
              <span className="sr-only">Project</span>
              <Select value={project} onChange={event => update({project: event.target.value})}>
                <option value="">All projects</option>
                {projects.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
              </Select>
            </label>}
          </div>
        </div>
        <div className="task-layout-switch" role="group" aria-label="Task layout">
          {layouts.map(({label, value}) => (
            <Button key={value} variant="ghost" size="sm" aria-pressed={layout === value} onClick={() => update({layout: value})}>
              {label}
            </Button>
          ))}
        </div>
      </div>
      {chips.length > 0 && <div className="task-filter-chips">
        {chips.map(chip => <button key={chip.key} type="button" aria-label={"Remove filter " + chip.label}
          onClick={() => update({[chip.key]: ""})}>
          <span>{chip.label}</span><X size={13} aria-hidden="true"/>
        </button>)}
      </div>}
      <Card className="work-panel task-surface">
        <div className="task-results">
          <span role="status">{filtered.length} {filtered.length === 1 ? "task" : "tasks"}</span>
          {(status || priority || (!detailId && project) || query) && <button type="button"
            className="text-btn" onClick={clearFilters}>Clear filters</button>}
        </div>
        {!filtered.length ? tasks.length
          ? <EmptyState title="No matching tasks" icon={<Search/>}
            action={<Button variant="secondary" onClick={resetSearch}>Clear search and filters</Button>}>
            Try a different search or clear your filters to see all tasks.
          </EmptyState>
          : <EmptyState title="No tasks yet" icon={<ListTodo/>}
            action={projects.length ? newButton("task", "Create a task") : newButton("project", "Create your first project")}>
            {projects.length ? "Add a task to start tracking work." : "Create a project first, then add your tasks."}
          </EmptyState>
        : layout === "board"
          ? <TaskBoard rows={filtered} today={today} edit={task => setEditor({kind: "task", task})}
            change={(task, next) => changeStatus(task.id, next)}/>
          : phone
            ? <WorkspaceTaskCards {...rowProps} setSort={key => update({sort: key, dir: "asc"})}/>
            : <WorkspaceTaskTable {...rowProps}/>}
      </Card>
    </div>
  );
}
