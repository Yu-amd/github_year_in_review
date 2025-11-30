/**
 * Validation utilities
 */

export function validateGitHubUsername(username: string): { valid: boolean; error?: string } {
  if (!username || username.trim().length === 0) {
    return { valid: false, error: 'Username is required' };
  }

  const trimmed = username.trim();

  // GitHub username rules:
  // - Alphanumeric characters and hyphens
  // - Cannot start or end with a hyphen
  // - Cannot have consecutive hyphens
  // - 1-39 characters
  const pattern = /^[a-zA-Z0-9]([a-zA-Z0-9]|-(?![.-])){0,38}$/;

  if (!pattern.test(trimmed)) {
    return {
      valid: false,
      error: 'Invalid GitHub username format. Username must be 1-39 characters, alphanumeric with hyphens, and cannot start/end with a hyphen.',
    };
  }

  return { valid: true };
}

export function validateGitHubToken(token: string): { valid: boolean; error?: string } {
  if (!token || token.trim().length === 0) {
    return { valid: true }; // Token is optional
  }

  const trimmed = token.trim();

  // GitHub tokens are typically 40 characters (classic) or longer (fine-grained)
  if (trimmed.length < 20) {
    return { valid: false, error: 'Token appears to be too short' };
  }

  // Basic format check - alphanumeric with possible special characters
  if (!/^[a-zA-Z0-9_\-]+$/.test(trimmed)) {
    return { valid: false, error: 'Token contains invalid characters' };
  }

  return { valid: true };
}

