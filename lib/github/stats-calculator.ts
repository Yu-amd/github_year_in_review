/**
 * GitHub Stats Calculator
 * Processes raw GitHub API data into structured statistics
 */

import { GitHubStats } from '@/types/github';

export interface RepoData {
  name: string;
  full_name: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  created_at: string;
  private: boolean;
}

export interface CommitData {
  sha: string;
  commit: {
    author: {
      date: string;
    };
  };
}

export interface CommitDetail {
  stats?: {
    total: number;
    additions: number;
    deletions: number;
  };
}

export interface PullRequestData {
  user: {
    login: string;
  };
}

export class StatsCalculator {
  private currentYear: number;
  private yearStart: string;
  private contributionMap: Record<string, number> = {};

  constructor(year: number) {
    this.currentYear = year;
    this.yearStart = `${year}-01-01T00:00:00Z`;
    this.initializeContributionMap();
  }

  private initializeContributionMap() {
    const currentDate = new Date();
    const yearEnd =
      currentDate > new Date(this.currentYear, 11, 31)
        ? new Date(this.currentYear, 11, 31)
        : currentDate;
    const daysDiff = Math.floor(
      (yearEnd.getTime() - new Date(this.currentYear, 0, 1).getTime()) / (1000 * 60 * 60 * 24)
    );

    for (let i = 0; i <= daysDiff; i++) {
      const date = new Date(this.currentYear, 0, i + 1);
      const dateStr = date.toISOString().split('T')[0];
      this.contributionMap[dateStr] = 0;
    }
  }

  calculateRepoMetrics(repos: RepoData[]) {
    let totalStars = 0;
    let totalForks = 0;
    let reposCreatedThisYear = 0;
    let publicRepos = 0;
    const languageMap: Record<string, number> = {};

    for (const repo of repos) {
      totalStars += repo.stargazers_count || 0;
      totalForks += repo.forks_count || 0;

      if (!repo.private) {
        publicRepos++;
      }

      const createdAt = new Date(repo.created_at);
      if (createdAt.getFullYear() === this.currentYear) {
        reposCreatedThisYear++;
      }

      if (repo.language) {
        languageMap[repo.language] = (languageMap[repo.language] || 0) + 1;
      }
    }

    const reposWithLanguages = repos.filter((repo) => repo.language).length || 1;
    const topLanguages = Object.entries(languageMap)
      .map(([name, count]) => ({
        name,
        percentage: Math.round((count / reposWithLanguages) * 100),
      }))
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, 5);

    return {
      totalStars,
      totalForks,
      reposCreatedThisYear,
      publicRepos,
      topLanguages,
    };
  }

  processCommits(
    commits: CommitData[],
    username: string,
    repoName: string
  ): {
    totalCommits: number;
    repoCommits: number;
  } {
    let totalCommits = 0;
    let repoCommits = 0;

    for (const commit of commits) {
      if (commit.commit?.author?.date) {
        const commitDate = new Date(commit.commit.author.date);
        if (commitDate.getFullYear() === this.currentYear) {
          const dateStr = commitDate.toISOString().split('T')[0];
          this.contributionMap[dateStr] = (this.contributionMap[dateStr] || 0) + 1;
          totalCommits++;
          repoCommits++;
        }
      }
    }

    return { totalCommits, repoCommits };
  }

  processCommitStats(commitDetails: CommitDetail[]): {
    filesChanged: number;
    linesAdded: number;
    linesDeleted: number;
    commitsWithStats: number;
  } {
    let filesChanged = 0;
    let linesAdded = 0;
    let linesDeleted = 0;
    let commitsWithStats = 0;

    for (const detail of commitDetails) {
      if (detail.stats) {
        filesChanged += detail.stats.total || 0;
        linesAdded += detail.stats.additions || 0;
        linesDeleted += detail.stats.deletions || 0;
        commitsWithStats++;
      }
    }

    return { filesChanged, linesAdded, linesDeleted, commitsWithStats };
  }

  processPullRequests(prs: PullRequestData[], username: string): number {
    return prs.filter((pr) => pr.user?.login === username).length;
  }

  getContributionGraph(): Array<{ date: string; count: number }> {
    return Object.entries(this.contributionMap)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  calculateStreaks(contributionGraph: Array<{ date: string; count: number }>): {
    longestStreak: number;
    currentStreak: number;
  } {
    // Simplified streak calculation - can be enhanced
    const sortedDates = contributionGraph
      .filter((d) => d.count > 0)
      .map((d) => new Date(d.date))
      .sort((a, b) => a.getTime() - b.getTime());

    let longestStreak = 0;
    let currentStreak = 0;
    let tempStreak = 1;

    for (let i = 1; i < sortedDates.length; i++) {
      const daysDiff =
        (sortedDates[i].getTime() - sortedDates[i - 1].getTime()) / (1000 * 60 * 60 * 24);
      if (daysDiff === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);

    // Calculate current streak from today backwards
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let checkDate = new Date(today);

    while (true) {
      const dateStr = checkDate.toISOString().split('T')[0];
      const contribution = contributionGraph.find((c) => c.date === dateStr);
      if (contribution && contribution.count > 0) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    return {
      longestStreak: Math.max(longestStreak, 0),
      currentStreak: Math.max(currentStreak, 0),
    };
  }
}

