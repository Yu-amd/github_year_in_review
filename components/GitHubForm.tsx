'use client';

import { useState, FormEvent, useEffect } from 'react';
import Input from './ui/Input';
import Button from './ui/Button';
import Alert from './ui/Alert';
import { InfoIcon, ChevronDownIcon, ChevronUpIcon } from './ui/Icons';

interface GitHubFormProps {
  onSubmit: (username: string, token?: string) => void;
  loading: boolean;
}

export default function GitHubForm({ onSubmit, loading }: GitHubFormProps) {
  const [username, setUsername] = useState('');
  const [token, setToken] = useState('');
  const [showTokenHelp, setShowTokenHelp] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load token from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('github_token');
    if (savedToken) {
      setToken(savedToken);
    }
  }, []);

  const validateUsername = (value: string): boolean => {
    // GitHub username validation: alphanumeric, hyphens, no consecutive hyphens, 1-39 chars
    const pattern = /^[a-zA-Z0-9]([a-zA-Z0-9]|-(?![.-])){0,38}$/;
    return pattern.test(value);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedUsername = username.trim();
    
    if (!trimmedUsername) {
      setError('Username is required');
      return;
    }

    if (!validateUsername(trimmedUsername)) {
      setError('Invalid GitHub username format');
      return;
    }

    // Save token to localStorage
    if (token.trim()) {
      localStorage.setItem('github_token', token.trim());
    } else {
      localStorage.removeItem('github_token');
    }
    
    onSubmit(trimmedUsername, token.trim() || undefined);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Input
          id="username"
          label="GitHub Username"
          type="text"
          value={username}
          onChange={(e) => {
            setUsername(e.target.value);
            setError(null);
          }}
          placeholder="Enter your GitHub username"
          disabled={loading}
          required
          error={error || undefined}
        />
      </div>
      
      <div>
        <div className="flex items-center justify-between mb-2">
          <label htmlFor="token" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            GitHub Token (Optional)
          </label>
          <button
            type="button"
            onClick={() => setShowTokenHelp(!showTokenHelp)}
            className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            {showTokenHelp ? (
              <>
                <ChevronUpIcon className="w-3 h-3" />
                Hide
              </>
            ) : (
              <>
                <InfoIcon className="w-3 h-3" />
                Where to get?
              </>
            )}
          </button>
        </div>
        
        {showTokenHelp && (
          <Alert variant="info" className="mb-2">
            <p className="mb-2 font-semibold">Get a GitHub Personal Access Token:</p>
            <ol className="list-decimal list-inside space-y-1 ml-2 text-sm">
              <li>
                Go to{' '}
                <a
                  href="https://github.com/settings/tokens"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:no-underline font-medium"
                >
                  GitHub Settings → Tokens
                </a>
              </li>
              <li>Click &quot;Generate new token (classic)&quot;</li>
              <li>Give it a name (e.g., &quot;Year in Review&quot;)</li>
              <li>
                <strong>No scopes needed</strong> - just create it
              </li>
              <li>Copy the token and paste it here</li>
            </ol>
            <p className="mt-2 text-sm">
              <strong>Why?</strong> Without a token: 60 requests/hour. With token: 5,000
              requests/hour!
            </p>
          </Alert>
        )}
        
        <Input
          id="token"
          type="password"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Optional: Enter GitHub token for higher rate limits"
          disabled={loading}
          helperText="Token is saved locally in your browser"
        />
      </div>
      
      <Button type="submit" disabled={loading || !username.trim()} isLoading={loading} className="w-full">
        Generate Year in Review
      </Button>
    </form>
  );
}

