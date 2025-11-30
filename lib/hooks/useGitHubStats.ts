/**
 * Custom hook for fetching GitHub stats
 */

import { useState, useCallback } from 'react';
import { GitHubStats } from '@/types/github';

interface UseGitHubStatsReturn {
  stats: GitHubStats | null;
  loading: boolean;
  error: string | null;
  fetchStats: (username: string, token?: string) => Promise<void>;
  clearStats: () => void;
}

export function useGitHubStats(): UseGitHubStatsReturn {
  const [stats, setStats] = useState<GitHubStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async (username: string, token?: string) => {
    setLoading(true);
    setError(null);

    try {
      const url = new URL('/api/github', window.location.origin);
      url.searchParams.set('username', username);
      if (token) {
        url.searchParams.set('token', token);
      }

      const response = await fetch(url.toString());
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Failed to fetch GitHub data (${response.status})`);
      }

      setStats(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearStats = useCallback(() => {
    setStats(null);
    setError(null);
  }, []);

  return {
    stats,
    loading,
    error,
    fetchStats,
    clearStats,
  };
}

