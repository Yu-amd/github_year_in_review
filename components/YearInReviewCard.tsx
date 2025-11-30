'use client';

import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import html2canvas from 'html2canvas';
import { GitHubStats } from '@/types/github';
import { MetricVisibility } from '@/types/metrics';
import ExportCard from './ExportCard';
import ContributionHeatmap from './ContributionHeatmap';
import ContributionHeatmapExport from './ContributionHeatmapExport';
import Button from './ui/Button';
import { DownloadIcon } from './ui/Icons';

interface YearInReviewCardProps {
  stats: GitHubStats;
  metricVisibility: MetricVisibility;
}

export default function YearInReviewCard({ stats, metricVisibility }: YearInReviewCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  // Calculate some additional stats
  const avgCommitsPerDay = Math.round(stats.totalCommits / 365);
  const topThreeLanguages = stats.topLanguages.slice(0, 3).map(lang => lang.name).join(', ') || 'N/A';

  // Filter main stats based on visibility only
  const mainStats = [
    { visible: metricVisibility.totalContributions, value: stats.totalContributions, displayValue: stats.totalContributions.toLocaleString(), label: 'Contributions', color: 'text-green-400' },
    { visible: metricVisibility.totalCommits, value: stats.totalCommits, displayValue: stats.totalCommits.toLocaleString(), label: 'Commits', color: 'text-blue-400' },
    { visible: metricVisibility.totalPRs, value: stats.totalPRs, displayValue: stats.totalPRs.toLocaleString(), label: 'PRs', color: 'text-purple-400' },
  ].filter(stat => stat.visible);

  // Filter secondary stats based on visibility only
  const secondaryStats = [
    { visible: metricVisibility.totalStars, value: stats.totalStars, displayValue: stats.totalStars.toLocaleString(), label: 'Stars', color: 'text-yellow-400' },
    { visible: metricVisibility.currentStreak, value: stats.currentStreak, displayValue: stats.currentStreak.toString(), label: 'Streak', color: 'text-pink-400' },
    { visible: metricVisibility.topLanguages, value: topThreeLanguages !== 'N/A' ? 1 : 0, displayValue: topThreeLanguages, label: 'Top Languages', color: 'text-cyan-400' },
    { visible: metricVisibility.avgCommitsPerDay, value: avgCommitsPerDay, displayValue: avgCommitsPerDay.toString(), label: 'Avg/Day', color: 'text-orange-400' },
    // Repository metrics
    { visible: metricVisibility.totalRepos, value: stats.totalRepos, displayValue: stats.totalRepos.toLocaleString(), label: 'Total Repos', color: 'text-indigo-400' },
    { visible: metricVisibility.reposCreatedThisYear, value: stats.reposCreatedThisYear, displayValue: stats.reposCreatedThisYear.toLocaleString(), label: 'Repos Created', color: 'text-violet-400' },
    { visible: metricVisibility.totalForks, value: stats.totalForks, displayValue: stats.totalForks.toLocaleString(), label: 'Total Forks', color: 'text-fuchsia-400' },
    // Code metrics
    { visible: metricVisibility.filesChanged, value: stats.filesChanged, displayValue: stats.filesChanged.toLocaleString(), label: 'Files Changed', color: 'text-teal-400' },
    { visible: metricVisibility.mostActiveRepo, value: stats.mostActiveRepo !== 'N/A' ? 1 : 0, displayValue: stats.mostActiveRepo, label: 'Most Active Repo', color: 'text-rose-400' },
    { visible: metricVisibility.linesAdded, value: stats.linesAdded, displayValue: stats.linesAdded.toLocaleString(), label: 'Lines Added', color: 'text-green-500' },
    { visible: metricVisibility.linesDeleted, value: stats.linesDeleted, displayValue: stats.linesDeleted.toLocaleString(), label: 'Lines Deleted', color: 'text-red-500' },
    { visible: metricVisibility.netLinesOfCode, value: stats.netLinesOfCode, displayValue: stats.netLinesOfCode.toLocaleString(), label: 'Net Lines', color: 'text-blue-500' },
    { visible: metricVisibility.avgFilesPerCommit, value: stats.avgFilesPerCommit, displayValue: stats.avgFilesPerCommit.toString(), label: 'Avg Files/Commit', color: 'text-amber-400' },
  ].filter(stat => stat.visible);

  const downloadImage = async () => {
    setDownloading(true);
    try {
      // First, preload the avatar image and convert it to a data URL to avoid CORS issues
      let avatarDataUrl = '';
      if (stats.avatarUrl) {
        try {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          avatarDataUrl = await new Promise<string>((resolve) => {
            const timeout = setTimeout(() => {
              // Timeout fallback - use original URL
              resolve(stats.avatarUrl);
            }, 5000);

            img.onload = () => {
              clearTimeout(timeout);
              try {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                  ctx.drawImage(img, 0, 0);
                  const dataUrl = canvas.toDataURL('image/png');
                  resolve(dataUrl);
                } else {
                  resolve(stats.avatarUrl);
                }
              } catch (e) {
                console.warn('Failed to convert image to data URL:', e);
                resolve(stats.avatarUrl);
              }
            };
            img.onerror = () => {
              clearTimeout(timeout);
              // If CORS fails, try using the original URL
              // html2canvas might still be able to capture it
              resolve(stats.avatarUrl);
            };
            img.src = stats.avatarUrl;
          });
        } catch (e) {
          console.warn('Error loading avatar image:', e);
          // Fallback to original URL
          avatarDataUrl = stats.avatarUrl;
        }
      }

      // Create a hidden container for the export card
      const exportContainer = document.createElement('div');
      exportContainer.style.position = 'absolute';
      exportContainer.style.left = '-9999px';
      exportContainer.style.top = '0';
      exportContainer.style.width = '1200px';
      exportContainer.style.height = '480px';
      document.body.appendChild(exportContainer);

      // Wait for container to be in DOM
      await new Promise(resolve => setTimeout(resolve, 100));

      // Render the export card with loaded image
      const root = createRoot(exportContainer);
      let imageLoadResolve: () => void;
      const imageLoadPromise = new Promise<void>(resolve => {
        imageLoadResolve = resolve;
      });

      root.render(
        <ExportCard 
          stats={{ ...stats, avatarUrl: avatarDataUrl }} 
          onImageLoad={imageLoadResolve!}
          metricVisibility={metricVisibility}
        />
      );

      // Wait for the image to actually load
      await imageLoadPromise;
      // Give it a bit more time for rendering
      await new Promise(resolve => setTimeout(resolve, 200));

      const canvas = await html2canvas(exportContainer, {
        backgroundColor: '#1f2937',
        scale: 2,
        logging: false,
        width: 1200,
        height: 480,
        useCORS: true,
        allowTaint: false,
      });
      
      root.unmount();
      document.body.removeChild(exportContainer);
      
      const link = document.createElement('a');
      link.download = `github-year-in-review-${stats.username}-${stats.year}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Error generating image:', error);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6 w-full">
      {/* Preview Card - Scaled down for preview */}
      <div className="rounded-lg border-2 border-gray-200 dark:border-gray-700 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 p-3 sm:p-4 w-full overflow-hidden shadow-inner relative isolate" style={{ minHeight: '500px' }}>
        <div className="w-full flex items-start justify-center overflow-y-auto overflow-x-auto" style={{ maxHeight: '600px' }}>
          <div
            ref={cardRef}
            className="transition-transform duration-300 hover:scale-[0.77]"
            style={{ 
              width: '1200px', 
              height: '480px',
              transform: 'scale(0.75)',
              transformOrigin: 'top center',
              flexShrink: 0,
              position: 'relative',
              isolation: 'isolate',
              margin: '0 auto'
            }}
          >
            <ExportCard stats={stats} metricVisibility={metricVisibility} />
          </div>
        </div>
      </div>

      {/* Download Button */}
      <Button
        onClick={downloadImage}
        disabled={downloading}
        isLoading={downloading}
        variant="primary"
        size="lg"
        className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
      >
        {downloading ? 'Generating Image...' : (
          <span className="flex items-center justify-center gap-2">
            <DownloadIcon className="w-5 h-5" />
            Download LinkedIn-Ready Image
          </span>
        )}
      </Button>

      <div className="text-center space-y-1">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Image optimized for social media (1200×480px)
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500">
          High resolution PNG format • Ready to share
        </p>
      </div>
    </div>
  );
}

