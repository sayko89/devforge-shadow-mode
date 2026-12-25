import { Bug, Priority, Project, Task } from "../types";
import { AppData } from "./dataCommands";

export interface GitHubIssue {
  number: number;
  title: string;
  created_at: string;
  updated_at: string;
  labels: ({ name?: string } | string)[];
  pull_request?: unknown;
}

const LIMIT = 50;

const labelsOf = (issue: GitHubIssue) =>
  issue.labels.map((l) => (typeof l === "string" ? l : l.name ?? "")).filter(Boolean);

const levelFrom = (labels: string[]): Priority => {
  const text = labels.join(" ").toLowerCase();
  if (/critical|blocker|urgent|\bp0\b/.test(text)) return "critical";
  if (/\bhigh\b|\bp1\b/.test(text)) return "high";
  if (/\blow\b|minor|trivial|\bp3\b/.test(text)) return "low";
  return "medium";
};

/** Reads open issues of a public repository. No token is used, so GitHub allows 60 calls an hour. */
export const fetchIssues = async (repo: string): Promise<GitHubIssue[]> => {
  let res: Response;
  try {
    res = await fetch(`https://api.github.com/repos/${repo}/issues?state=open&per_page=${LIMIT}`, {
      headers: { Accept: "application/vnd.github+json" },
    });
  } catch {
    throw new Error("Could not reach GitHub. Check your connection.");
  }
  if (res.status === 404) throw new Error(`Repository '${repo}' not found or private.`);
  if (res.status === 403 || res.status === 429) {
    throw new Error("GitHub rate limit reached. Try again within an hour.");
  }
  if (!res.ok) throw new Error(`GitHub answered with status ${res.status}.`);
  const items: GitHubIssue[] = await res.json();
  return items.filter((i) => !i.pull_request); // The issues endpoint also returns pull requests.
};

/** Issues with a bug label become bugs, the rest become tasks. A second import replaces the first. */
export const mergeIssues = (data: AppData, repo: string, issues: GitHubIssue[]): AppData => {
  const projectId = `gh:${repo.toLowerCase()}`;
  const name = repo.split("/")[1];
  const today = new Date().toISOString().slice(0, 10);
  const project: Project = {
    id: projectId,
    name,
    description: `Open issues from github.com/${repo}`,
    status: "active",
    tags: ["github"],
    progress: 0,
    startDate: today,
    targetDate: today,
    source: "github",
  };
  const tasks: Task[] = [];
  const bugs: Bug[] = [];
  for (const issue of issues) {
    const tags = labelsOf(issue);
    const base = {
      id: `${projectId}#${issue.number}`,
      title: `#${issue.number} ${issue.title}`,
      projectId,
      projectName: name,
      tags,
      createdAt: issue.created_at,
      updatedAt: issue.updated_at,
    };
    if (tags.some((t) => /\bbug\b/i.test(t))) {
      bugs.push({ ...base, status: "open", severity: levelFrom(tags) });
    } else {
      tasks.push({ ...base, status: "todo", priority: levelFrom(tags) });
    }
  }
  const others = <T extends { projectId: string }>(items: T[]) =>
    items.filter((i) => i.projectId !== projectId);
  return {
    projects: [project, ...data.projects.filter((p) => p.id !== projectId)],
    tasks: [...tasks, ...others(data.tasks)],
    bugs: [...bugs, ...others(data.bugs)],
  };
};

/** Sample projects carry a fixed number; imported ones are measured from their own items. */
export const getProgress = (project: Project, tasks: Task[], bugs: Bug[]): number => {
  if (project.source !== "github") return project.progress;
  const items = [...tasks, ...bugs].filter((i) => i.projectId === project.id);
  const done = items.filter((i) => ["done", "resolved", "closed"].includes(i.status)).length;
  return items.length ? Math.round((done / items.length) * 100) : 0;
};
