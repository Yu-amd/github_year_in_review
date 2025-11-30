/**
 * Simple in-memory cache for GitHub API responses
 * Prevents duplicate requests during the same session
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

export class GitHubCache {
  private cache: Map<string, CacheEntry<any>> = new Map();
  private defaultTTL = 5 * 60 * 1000; // 5 minutes

  private generateKey(prefix: string, params: Record<string, any>): string {
    const sortedParams = Object.keys(params)
      .sort()
      .map((key) => `${key}:${params[key]}`)
      .join('|');
    return `${prefix}:${sortedParams}`;
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) {
      return null;
    }

    const now = Date.now();
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry.data as T;
  }

  set<T>(key: string, data: T, ttl?: number): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttl || this.defaultTTL,
    });
  }

  clear(): void {
    this.cache.clear();
  }

  // Helper methods for common cache keys
  getUserKey(username: string): string {
    return this.generateKey('user', { username });
  }

  getReposKey(username: string, perPage: number, sort: string): string {
    return this.generateKey('repos', { username, perPage, sort });
  }

  getCommitsKey(owner: string, repo: string, since: string, author: string): string {
    return this.generateKey('commits', { owner, repo, since, author });
  }

  getContributionsKey(username: string, year: number): string {
    return this.generateKey('contributions', { username, year });
  }
}

export const githubCache = new GitHubCache();

