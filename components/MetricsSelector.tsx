'use client';

import { MetricVisibility } from '@/types/metrics';

interface MetricsSelectorProps {
  visibility: MetricVisibility;
  onChange: (visibility: MetricVisibility) => void;
}

interface MetricGroup {
  title: string;
  metrics: Array<{
    key: keyof MetricVisibility;
    label: string;
    color: string;
  }>;
}

export default function MetricsSelector({ visibility, onChange }: MetricsSelectorProps) {
  const toggleMetric = (key: keyof MetricVisibility) => {
    onChange({
      ...visibility,
      [key]: !visibility[key],
    });
  };

  const metricGroups: MetricGroup[] = [
    {
      title: 'Core Metrics',
      metrics: [
        { key: 'totalContributions', label: 'Total Contributions', color: 'bg-green-400' },
        { key: 'totalCommits', label: 'Commits', color: 'bg-blue-400' },
        { key: 'totalPRs', label: 'Pull Requests', color: 'bg-purple-400' },
        { key: 'totalStars', label: 'Stars Received', color: 'bg-yellow-400' },
        { key: 'currentStreak', label: 'Current Streak', color: 'bg-pink-400' },
        { key: 'topLanguages', label: 'Top 3 Languages', color: 'bg-cyan-400' },
        { key: 'avgCommitsPerDay', label: 'Avg Commits/Day', color: 'bg-orange-400' },
        { key: 'heatmap', label: 'Contribution Heatmap', color: 'bg-emerald-400' },
      ],
    },
    {
      title: 'Repository Metrics',
      metrics: [
        { key: 'totalRepos', label: 'Total Repositories', color: 'bg-indigo-400' },
        { key: 'reposCreatedThisYear', label: 'Repos Created This Year', color: 'bg-violet-400' },
        { key: 'totalForks', label: 'Total Forks', color: 'bg-fuchsia-400' },
      ],
    },
    {
      title: 'Code Metrics',
      metrics: [
        { key: 'filesChanged', label: 'Files Changed', color: 'bg-teal-400' },
        { key: 'mostActiveRepo', label: 'Most Active Repo', color: 'bg-rose-400' },
        { key: 'linesAdded', label: 'Lines Added', color: 'bg-green-500' },
        { key: 'linesDeleted', label: 'Lines Deleted', color: 'bg-red-500' },
        { key: 'netLinesOfCode', label: 'Net Lines of Code', color: 'bg-blue-500' },
        { key: 'avgFilesPerCommit', label: 'Avg Files/Commit', color: 'bg-amber-400' },
      ],
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Select Metrics to Display
        </h3>
        <button
          onClick={() => {
            const allVisible = Object.values(visibility).every((v) => v);
            const newVisibility = Object.keys(visibility).reduce(
              (acc, key) => ({
                ...acc,
                [key]: !allVisible,
              }),
              {} as MetricVisibility
            );
            onChange(newVisibility);
          }}
          className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
        >
          {Object.values(visibility).every((v) => v) ? 'Deselect All' : 'Select All'}
        </button>
      </div>

      <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
        {metricGroups.map((group, groupIdx) => (
          <div key={groupIdx} className="space-y-2">
            <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              {group.title}
            </h4>
            <div className="space-y-1.5">
              {group.metrics.map((metric) => (
                <label
                  key={metric.key}
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-all duration-150 group"
                >
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <div
                      className={`w-3 h-3 rounded-full ${metric.color} flex-shrink-0 ring-1 ring-gray-200 dark:ring-gray-600`}
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300 truncate">
                      {metric.label}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={visibility[metric.key]}
                    onChange={() => toggleMetric(metric.key)}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600 cursor-pointer flex-shrink-0"
                  />
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

