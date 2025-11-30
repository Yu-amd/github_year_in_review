/**
 * GitHub API Client
 * Handles all GitHub API interactions with proper error handling and rate limiting
 */

export interface GitHubApiError {
  message: string;
  status: number;
  rateLimitRemaining?: number;
  rateLimitReset?: number;
}

export class GitHubApiClient {
  private baseUrl = 'https://api.github.com';
  private graphqlUrl = 'https://api.github.com/graphql';
  private token?: string;

  constructor(token?: string) {
    this.token = token || process.env.GITHUB_TOKEN;
  }

  private createHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'github-year-in-review',
    };

    if (this.token) {
      headers['Authorization'] = `token ${this.token}`;
    }

    return headers;
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    const rateLimitRemaining = response.headers.get('X-RateLimit-Remaining');
    const rateLimitReset = response.headers.get('X-RateLimit-Reset');

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      if (response.status === 403) {
        const isRateLimit = rateLimitRemaining === '0';
        const error: GitHubApiError = {
          message: isRateLimit
            ? this.token
              ? 'Rate limit exceeded. Please try again later.'
              : 'Rate limit exceeded. Add a GitHub token for higher limits (5,000/hour vs 60/hour).'
            : 'Forbidden: Access denied',
          status: 403,
          rateLimitRemaining: rateLimitRemaining ? parseInt(rateLimitRemaining) : undefined,
          rateLimitReset: rateLimitReset ? parseInt(rateLimitReset) : undefined,
        };
        throw error;
      }

      if (response.status === 404) {
        const error: GitHubApiError = {
          message: errorData.message || 'Resource not found',
          status: 404,
        };
        throw error;
      }

      const error: GitHubApiError = {
        message: errorData.message || `GitHub API error: ${response.status}`,
        status: response.status,
        rateLimitRemaining: rateLimitRemaining ? parseInt(rateLimitRemaining) : undefined,
      };
      throw error;
    }

    return response.json();
  }

  async getUser(username: string) {
    const response = await fetch(`${this.baseUrl}/users/${username}`, {
      headers: this.createHeaders(),
    });

    return this.handleResponse(response);
  }

  async getUserRepos(username: string, options: { perPage?: number; sort?: string } = {}) {
    const { perPage = 30, sort = 'updated' } = options;
    const response = await fetch(
      `${this.baseUrl}/users/${username}/repos?per_page=${perPage}&sort=${sort}`,
      {
        headers: this.createHeaders(),
      }
    );

    return this.handleResponse<any[]>(response);
  }

  async getRepoCommits(
    owner: string,
    repo: string,
    options: { since?: string; author?: string; perPage?: number } = {}
  ) {
    const { since, author, perPage = 100 } = options;
    const params = new URLSearchParams();
    if (since) params.set('since', since);
    if (author) params.set('author', author);
    params.set('per_page', perPage.toString());

    const response = await fetch(
      `${this.baseUrl}/repos/${owner}/${repo}/commits?${params.toString()}`,
      {
        headers: this.createHeaders(),
      }
    );

    return this.handleResponse<any[]>(response);
  }

  async getCommitDetails(owner: string, repo: string, sha: string) {
    const response = await fetch(
      `${this.baseUrl}/repos/${owner}/${repo}/commits/${sha}`,
      {
        headers: this.createHeaders(),
      }
    );

    return this.handleResponse<any>(response);
  }

  async getRepoPulls(
    owner: string,
    repo: string,
    options: { state?: string; since?: string; perPage?: number } = {}
  ) {
    const { state = 'all', since, perPage = 100 } = options;
    const params = new URLSearchParams();
    params.set('state', state);
    if (since) params.set('since', since);
    params.set('per_page', perPage.toString());

    const response = await fetch(
      `${this.baseUrl}/repos/${owner}/${repo}/pulls?${params.toString()}`,
      {
        headers: this.createHeaders(),
      }
    );

    return this.handleResponse<any[]>(response);
  }

  async getContributionCalendar(username: string, year: number) {
    if (!this.token) {
      return null;
    }

    const query = `
      query($login: String!, $from: DateTime!, $to: DateTime!) {
        user(login: $login) {
          contributionsCollection(from: $from, to: $to) {
            contributionCalendar {
              totalContributions
              weeks {
                contributionDays {
                  date
                  contributionCount
                }
              }
            }
          }
        }
      }
    `;

    const variables = {
      login: username,
      from: `${year}-01-01T00:00:00Z`,
      to: `${year}-12-31T23:59:59Z`,
    };

    const response = await fetch(this.graphqlUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `bearer ${this.token}`,
      },
      body: JSON.stringify({ query, variables }),
    });

    if (!response.ok) {
      console.warn('GraphQL contributions request failed', response.status);
      return null;
    }

    const result = await response.json();
    const weeks = result?.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
    
    if (!weeks) {
      return null;
    }

    const contributionGraph: Array<{ date: string; count: number }> = [];
    weeks.forEach((week: any) => {
      week.contributionDays.forEach((day: any) => {
        contributionGraph.push({
          date: day.date,
          count: day.contributionCount,
        });
      });
    });

    const totalContributions =
      result?.data?.user?.contributionsCollection?.contributionCalendar?.totalContributions ??
      contributionGraph.reduce((sum, day) => sum + (day.count || 0), 0);

    return {
      contributionGraph,
      totalContributions,
    };
  }
}

