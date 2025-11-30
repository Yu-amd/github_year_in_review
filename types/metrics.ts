export interface MetricVisibility {
  totalContributions: boolean;
  totalCommits: boolean;
  totalPRs: boolean;
  totalStars: boolean;
  currentStreak: boolean;
  topLanguages: boolean;
  avgCommitsPerDay: boolean;
  heatmap: boolean;
  // Repository metrics
  totalRepos: boolean;
  reposCreatedThisYear: boolean;
  totalForks: boolean;
  // Code metrics
  filesChanged: boolean;
  mostActiveRepo: boolean;
  linesAdded: boolean;
  linesDeleted: boolean;
  netLinesOfCode: boolean;
  avgFilesPerCommit: boolean;
}

export const defaultMetricVisibility: MetricVisibility = {
  totalContributions: true,
  totalCommits: true,
  totalPRs: true,
  totalStars: true,
  currentStreak: true,
  topLanguages: true,
  avgCommitsPerDay: true,
  heatmap: true,
  totalRepos: false,
  reposCreatedThisYear: false,
  totalForks: false,
  filesChanged: false,
  mostActiveRepo: false,
  linesAdded: false,
  linesDeleted: false,
  netLinesOfCode: false,
  avgFilesPerCommit: false,
};

