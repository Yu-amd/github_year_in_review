import { NextRequest, NextResponse } from 'next/server';
import { GitHubStats } from '@/types/github';
import { GitHubApiClient, GitHubApiError } from '@/lib/github/client';
import { StatsCalculator } from '@/lib/github/stats-calculator';
import { githubCache } from '@/lib/github/cache';

const MAX_REPOS_TO_PROCESS = 20;
const MAX_COMMITS_PER_REPO = 30;

async function fetchUserStats(username: string, token?: string): Promise<GitHubStats> {
  const client = new GitHubApiClient(token);
  const currentYear = new Date().getFullYear();
  const yearStart = `${currentYear}-01-01T00:00:00Z`;

  // Fetch user profile (with cache)
  const userCacheKey = githubCache.getUserKey(username);
  let userData = githubCache.get<any>(userCacheKey);
  
  if (!userData) {
    userData = await client.getUser(username);
    githubCache.set(userCacheKey, userData, 10 * 60 * 1000); // Cache for 10 minutes
  }

  // Fetch repositories (with cache)
  const reposCacheKey = githubCache.getReposKey(username, 30, 'updated');
  let reposData = githubCache.get<any[]>(reposCacheKey);
  
  if (!reposData) {
    reposData = await client.getUserRepos(username, { perPage: 30, sort: 'updated' });
    githubCache.set(reposCacheKey, reposData, 10 * 60 * 1000);
  }

  const calculator = new StatsCalculator(currentYear);
  const repoMetrics = calculator.calculateRepoMetrics(reposData);

  // Process repositories in batches to avoid rate limits
  const reposToProcess = reposData.slice(0, MAX_REPOS_TO_PROCESS);
  let totalCommits = 0;
  let totalPRs = 0;
  const repoCommitCounts: Record<string, number> = {};
  const commitDetails: any[] = [];
  let commitsWithStats = 0;

  // Process repos with controlled concurrency
  const processRepo = async (repo: any) => {
    try {
      // Fetch commits
      const commitsCacheKey = githubCache.getCommitsKey(
        repo.owner.login,
        repo.name,
        yearStart,
        username
      );
      let commits = githubCache.get<any[]>(commitsCacheKey);

      if (!commits) {
        commits = await client.getRepoCommits(repo.owner.login, repo.name, {
          since: yearStart,
          author: username,
          perPage: 100,
        });
        githubCache.set(commitsCacheKey, commits, 5 * 60 * 1000);
      }

      const { totalCommits: repoCommits, repoCommits: count } = calculator.processCommits(
        commits.slice(0, MAX_COMMITS_PER_REPO),
        username,
        repo.name
      );
      totalCommits += repoCommits;

      if (count > 0) {
        repoCommitCounts[repo.name] = count;
      }

      // Fetch commit stats for a subset
      const commitsToProcess = commits.slice(0, Math.min(commits.length, 10));
      for (const commit of commitsToProcess) {
        try {
          const commitDetail = await client.getCommitDetails(
            repo.owner.login,
            repo.name,
            commit.sha
          );
          commitDetails.push(commitDetail);
        } catch (e) {
          // Continue on error
        }
      }

      // Fetch PRs
      const prs = await client.getRepoPulls(repo.owner.login, repo.name, {
        state: 'all',
        since: yearStart,
        perPage: 100,
      });
      totalPRs += calculator.processPullRequests(prs, username);
    } catch (e) {
      // Continue processing other repos on error
      if (e instanceof Error && 'status' in e && (e as GitHubApiError).status === 403) {
        throw e; // Re-throw rate limit errors
      }
    }
  };

  // Process repos sequentially to respect rate limits
  for (const repo of reposToProcess) {
    try {
      await processRepo(repo);
    } catch (e) {
      if (e instanceof Error && 'status' in e && (e as GitHubApiError).status === 403) {
        // Rate limit hit - break early
        console.warn('Rate limit hit, stopping repo processing');
        break;
      }
    }
  }

  // Process commit stats
  const codeMetrics = calculator.processCommitStats(commitDetails);
  commitsWithStats = codeMetrics.commitsWithStats;

  // Get contribution graph
  let contributionGraph = calculator.getContributionGraph();
  let totalContributionsValue = totalCommits + totalPRs;

  // Try to get GraphQL contribution calendar (more accurate)
  try {
    const contributionsCacheKey = githubCache.getContributionsKey(username, currentYear);
    let graphQLContributions = githubCache.get<{
      contributionGraph: Array<{ date: string; count: number }>;
      totalContributions: number;
    }>(contributionsCacheKey);

    if (!graphQLContributions) {
      graphQLContributions = await client.getContributionCalendar(username, currentYear);
      if (graphQLContributions) {
        githubCache.set(contributionsCacheKey, graphQLContributions, 10 * 60 * 1000);
      }
    }

    if (graphQLContributions) {
      contributionGraph = graphQLContributions.contributionGraph;
      totalContributionsValue = graphQLContributions.totalContributions;
    }
  } catch (err) {
    console.warn('Unable to load GraphQL contributions calendar', err);
  }

  // Calculate streaks
  const streaks = calculator.calculateStreaks(contributionGraph);

  // Find most active repo
  const mostActiveRepo =
    Object.keys(repoCommitCounts).length > 0
      ? Object.entries(repoCommitCounts).sort((a, b) => b[1] - a[1])[0][0]
      : 'N/A';

  // Calculate additional metrics
  const netLinesOfCode = codeMetrics.linesAdded - codeMetrics.linesDeleted;
  const avgFilesPerCommit =
    commitsWithStats > 0 ? Math.round(codeMetrics.filesChanged / commitsWithStats) : 0;

  const stats: GitHubStats = {
    username: userData.login,
    totalContributions: totalContributionsValue,
    totalCommits,
    totalPRs,
    totalIssues: 0, // Not easily calculable without additional API calls
    totalStars: repoMetrics.totalStars,
    topLanguages: repoMetrics.topLanguages,
    contributionGraph,
    longestStreak: streaks.longestStreak,
    currentStreak: streaks.currentStreak,
    avatarUrl: userData.avatar_url,
    year: currentYear,
    totalRepos: reposData.length,
    reposCreatedThisYear: repoMetrics.reposCreatedThisYear,
    totalForks: repoMetrics.totalForks,
    publicRepos: repoMetrics.publicRepos,
    filesChanged: codeMetrics.filesChanged,
    mostActiveRepo,
    linesAdded: codeMetrics.linesAdded,
    linesDeleted: codeMetrics.linesDeleted,
    netLinesOfCode,
    avgFilesPerCommit,
  };

  return stats;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const username = searchParams.get('username');
  const token = searchParams.get('token') || undefined;

  if (!username) {
    return NextResponse.json({ error: 'Username is required' }, { status: 400 });
  }

  // Validate username format
  if (!/^[a-zA-Z0-9]([a-zA-Z0-9]|-(?![.-])){0,38}$/.test(username)) {
    return NextResponse.json({ error: 'Invalid username format' }, { status: 400 });
  }

  try {
    const stats = await fetchUserStats(username, token);
    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching GitHub data:', error);

    if (error instanceof Error && 'status' in error) {
      const apiError = error as GitHubApiError;
      return NextResponse.json(
        { error: apiError.message },
        { status: apiError.status }
      );
    }

    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: `Failed to fetch GitHub data: ${errorMessage}` },
      { status: 500 }
    );
  }
}
