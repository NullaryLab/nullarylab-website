export type ResearchCategory =
  | "Microstructure"
  | "Execution"
  | "Risk"
  | string;

export interface ResearchNote {
  id: string;
  code: string;
  title: string;
  category: ResearchCategory;
  abstract: string;
  methodology_md: string;
  equation: string;
  published: boolean;
  created_at: string;
}

export type RoadmapStatus = "IN_PREP" | "AUDITING" | "RELEASED" | string;

export interface OssRoadmapItem {
  id: string;
  repo_name: string;
  description: string;
  language: string;
  status: RoadmapStatus;
  github_url: string | null;
  sort_order: number;
  created_at: string;
}

export interface SiteConfigRow {
  key: string;
  value: string;
  updated_at: string;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  updated_at: string;
  archived: boolean;
}