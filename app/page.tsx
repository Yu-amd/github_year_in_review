'use client';

import { useState } from 'react';
import YearInReviewCard from '@/components/YearInReviewCard';
import GitHubForm from '@/components/GitHubForm';
import MetricsSelector from '@/components/MetricsSelector';
import Card from '@/components/ui/Card';
import Alert from '@/components/ui/Alert';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { MetricVisibility, defaultMetricVisibility } from '@/types/metrics';
import { useGitHubStats } from '@/lib/hooks/useGitHubStats';

export default function Home() {
  const { stats, loading, error, fetchStats } = useGitHubStats();
  const [metricVisibility, setMetricVisibility] = useState<MetricVisibility>(defaultMetricVisibility);

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            GitHub Year in Review
          </h1>
          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Create a beautiful LinkedIn-ready image showcasing your GitHub contributions and achievements
          </p>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Left Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <GitHubForm onSubmit={fetchStats} loading={loading} />
              {error && (
                <div className="mt-4 animate-fade-in">
                  <Alert variant="error">{error}</Alert>
                </div>
              )}
            </Card>

            {stats && (
              <Card>
                <MetricsSelector 
                  visibility={metricVisibility} 
                  onChange={setMetricVisibility}
                />
              </Card>
            )}
          </div>

          {/* Main Preview Area */}
          <div className="lg:col-span-2">
            <Card className="min-h-[500px] flex items-center justify-center overflow-hidden relative">
              {loading ? (
                <div className="flex flex-col items-center gap-4 animate-fade-in">
                  <LoadingSpinner size="lg" />
                  <p className="text-gray-600 dark:text-gray-400">
                    Fetching your GitHub data...
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-500">
                    This may take a moment
                  </p>
                </div>
              ) : stats ? (
                <div className="animate-fade-in w-full">
                  <YearInReviewCard stats={stats} metricVisibility={metricVisibility} />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center p-8">
                  <div className="w-24 h-24 mb-4 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 flex items-center justify-center">
                    <svg
                      className="w-12 h-12 text-blue-600 dark:text-blue-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                      />
                    </svg>
                  </div>
                  <p className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Ready to create your year in review?
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md">
                    Enter your GitHub username above to generate a beautiful summary of your coding journey
                  </p>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}

