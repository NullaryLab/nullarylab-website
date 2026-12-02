import { GITHUB_REPOS_API } from "@/lib/site";
import type { GitHubRepo } from "@/lib/types";

export interface GitHubResult {
  repos: GitHubRepo[];
  ok: boolean;
  notice?: string;
}

/**
 * Fetch public repos for the NullaryLab org.
 * Never throws: 404 / rate-limit / empty arrays resolve to a clean notice so
 * the roadmap (Supabase-backed) carries upcoming releases instead.
 */
export async function fetchOrgRepos(): Promise<GitHubResult> {
  const token = process.env.GITHUB_TOKEN;
  try {
    const res = await fetch(GITHUB_REPOS_API, {
      headers: {
        Accept: "application/vnd.github+json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return { repos: [], ok: false };
    }

    const data = (await res.json()) as GitHubRepo[];
    if (!Array.isArray(data) || data.length === 0) {
      return { repos: [], ok: false };
    }

    const repos = data
      .filter((r) => !r.archived)
      .slice(0, 6)
      .map((r) => ({
        id: r.id,
        name: r.name,
        full_name: r.full_name,
        description: r.description,
        html_url: r.html_url,
        language: r.language,
        stargazers_count: r.stargazers_count,
        updated_at: r.updated_at,
        archived: r.archived,
      }));

    if (repos.length === 0) return { repos: [], ok: false };
    return { repos, ok: true };
  } catch {
    return { repos: [], ok: false };
  }
}