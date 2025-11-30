export interface Language {
  name: string;
  percentage: number;
}

export interface ContributionDay {
  date: string;
  count: number;
}

export interface GitHubStats {
  username: string;
  totalContributions: number;
  totalCommits: number;
  totalPRs: number;
  totalIssues: number;
  totalStars: number;
  topLanguages: Language[];
  contributionGraph: ContributionDay[];
  longestStreak: number;
  currentStreak: number;
  avatarUrl: string;
  year: number;
  // Repository metrics
  totalRepos: number;
  reposCreatedThisYear: number;
  totalForks: number;
  publicRepos: number;
  // Code metrics
  filesChanged: number;
  mostActiveRepo: string;
  linesAdded: number;
  linesDeleted: number;
  netLinesOfCode: number;
  avgFilesPerCommit: number;
}

export interface GitHubUser {
  login: string;
  avatar_url: string;
  name?: string;
  bio?: string;
  public_repos?: number;
  followers?: number;
  following?: number;
}

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  owner: {
    login: string;
  };
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  created_at: string;
  updated_at: string;
  private: boolean;
}

