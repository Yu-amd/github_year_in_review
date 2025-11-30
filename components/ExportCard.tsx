'use client';

import { useEffect, useRef, useState } from 'react';
import { GitHubStats } from '@/types/github';
import { MetricVisibility } from '@/types/metrics';
import ContributionHeatmapExport from './ContributionHeatmapExport';

interface ExportCardProps {
  stats: GitHubStats;
  onImageLoad?: () => void;
  metricVisibility: MetricVisibility;
}

export default function ExportCard({ stats, onImageLoad, metricVisibility }: ExportCardProps) {
  const avgCommitsPerDay = Math.round(stats.totalCommits / 365);
  const topThreeLanguages = stats.topLanguages.slice(0, 3).map(lang => lang.name).join(', ') || 'N/A';
  const imgRef = useRef<HTMLImageElement>(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Filter main stats based on visibility only
  const mainStats = [
    { visible: metricVisibility.totalContributions, value: stats.totalContributions, displayValue: stats.totalContributions.toLocaleString(), label: 'Total Contributions', color: '#4ade80' },
    { visible: metricVisibility.totalCommits, value: stats.totalCommits, displayValue: stats.totalCommits.toLocaleString(), label: 'Commits', color: '#60a5fa' },
    { visible: metricVisibility.totalPRs, value: stats.totalPRs, displayValue: stats.totalPRs.toLocaleString(), label: 'Pull Requests', color: '#a78bfa' },
  ].filter(stat => stat.visible);

  // Filter secondary stats based on visibility only
  const secondaryStats = [
    { visible: metricVisibility.totalStars, value: stats.totalStars, displayValue: stats.totalStars.toLocaleString(), label: 'Stars Received', color: '#fbbf24' },
    { visible: metricVisibility.currentStreak, value: stats.currentStreak, displayValue: stats.currentStreak.toString(), label: 'Day Streak', color: '#f472b6' },
    { visible: metricVisibility.topLanguages, value: topThreeLanguages !== 'N/A' ? 1 : 0, displayValue: topThreeLanguages, label: 'Top Languages', color: '#22d3ee' },
    { visible: metricVisibility.avgCommitsPerDay, value: avgCommitsPerDay, displayValue: avgCommitsPerDay.toString(), label: 'Avg/Day', color: '#fb923c' },
    // Repository metrics
    { visible: metricVisibility.totalRepos, value: stats.totalRepos, displayValue: stats.totalRepos.toLocaleString(), label: 'Total Repos', color: '#818cf8' },
    { visible: metricVisibility.reposCreatedThisYear, value: stats.reposCreatedThisYear, displayValue: stats.reposCreatedThisYear.toLocaleString(), label: 'Repos Created', color: '#a78bfa' },
    { visible: metricVisibility.totalForks, value: stats.totalForks, displayValue: stats.totalForks.toLocaleString(), label: 'Total Forks', color: '#ec4899' },
    // Code metrics
    { visible: metricVisibility.filesChanged, value: stats.filesChanged, displayValue: stats.filesChanged.toLocaleString(), label: 'Files Changed', color: '#14b8a6' },
    { visible: metricVisibility.mostActiveRepo, value: stats.mostActiveRepo !== 'N/A' ? 1 : 0, displayValue: stats.mostActiveRepo, label: 'Most Active Repo', color: '#f43f5e' },
    { visible: metricVisibility.linesAdded, value: stats.linesAdded, displayValue: stats.linesAdded.toLocaleString(), label: 'Lines Added', color: '#22c55e' },
    { visible: metricVisibility.linesDeleted, value: stats.linesDeleted, displayValue: stats.linesDeleted.toLocaleString(), label: 'Lines Deleted', color: '#ef4444' },
    { visible: metricVisibility.netLinesOfCode, value: stats.netLinesOfCode, displayValue: stats.netLinesOfCode.toLocaleString(), label: 'Net Lines of Code', color: '#3b82f6' },
    { visible: metricVisibility.avgFilesPerCommit, value: stats.avgFilesPerCommit, displayValue: stats.avgFilesPerCommit.toString(), label: 'Avg Files/Commit', color: '#f59e0b' },
  ].filter(stat => stat.visible);

  useEffect(() => {
    if (imgRef.current && imgRef.current.complete && onImageLoad) {
      onImageLoad();
      setImageLoaded(true);
    }
  }, [onImageLoad]);

  const handleImageLoad = () => {
    setImageLoaded(true);
    if (onImageLoad) {
      onImageLoad();
    }
  };

  return (
    <div
      className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white"
      style={{ 
        width: '1200px', 
        height: '480px', 
        padding: '28px 32px', 
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif', 
        boxSizing: 'border-box',
        overflow: 'hidden',
        position: 'relative'
      }}
    >
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexShrink: 0 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1 style={{ fontSize: '30px', fontWeight: 'bold', marginBottom: '4px', lineHeight: '1.2', wordBreak: 'break-word', overflowWrap: 'break-word' }}>
              {stats.year} GitHub Year in Review
            </h1>
            <p style={{ fontSize: '15px', color: '#d1d5db', lineHeight: '1.2', wordBreak: 'break-word', overflowWrap: 'break-word' }}>@{stats.username}</p>
          </div>
          {stats.avatarUrl && (
            <img
              ref={imgRef}
              src={stats.avatarUrl}
              alt={stats.username}
              crossOrigin="anonymous"
              onLoad={handleImageLoad}
              onError={() => {
                setImageLoaded(true);
                if (onImageLoad) onImageLoad();
              }}
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                border: '3px solid white',
                objectFit: 'cover',
                flexShrink: 0,
                marginLeft: '16px'
              }}
            />
          )}
        </div>

        {/* Metrics Section - evenly distributed */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
          {/* All Metrics Combined - evenly distributed grid */}
          {(mainStats.length > 0 || secondaryStats.length > 0) && (() => {
            const allMetrics = [...mainStats, ...secondaryStats];
            const totalMetrics = allMetrics.length;
            // Calculate optimal columns: prefer 3-4 columns for better distribution
            const optimalCols = totalMetrics <= 3 ? totalMetrics : totalMetrics <= 6 ? 3 : 4;
            return (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: `repeat(${optimalCols}, 1fr)`, 
              gap: '12px',
              flexShrink: 0,
              marginBottom: metricVisibility.heatmap ? '12px' : '0'
            }}>
              {mainStats.map((stat, index) => (
                <div key={`main-${index}`} style={{ backgroundColor: 'rgba(31, 41, 55, 0.5)', borderRadius: '8px', padding: '12px', display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: 0 }}>
                  <div style={{ fontSize: '26px', fontWeight: 'bold', color: stat.color, marginBottom: '4px', lineHeight: '1.1', wordBreak: 'break-word', overflowWrap: 'break-word' }}>
                    {stat.displayValue}
                  </div>
                  <div style={{ fontSize: '12px', color: '#d1d5db', lineHeight: '1.2', wordBreak: 'break-word', overflowWrap: 'break-word' }}>{stat.label}</div>
                </div>
              ))}
              {secondaryStats.map((stat, index) => {
                const isLanguages = stat.label === 'Top Languages';
                const isLongText = stat.label === 'Most Active Repo' || isLanguages;
                return (
                <div key={`secondary-${index}`} style={{ backgroundColor: 'rgba(31, 41, 55, 0.5)', borderRadius: '8px', padding: '12px', display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center', minHeight: 0 }}>
                  <div style={{ 
                    fontSize: isLanguages ? '18px' : '24px', 
                    fontWeight: 'bold', 
                    color: stat.color, 
                    marginBottom: '4px', 
                    lineHeight: '1.1',
                    wordBreak: 'break-word',
                    overflowWrap: 'break-word',
                    whiteSpace: isLongText ? 'normal' : 'nowrap',
                    hyphens: 'auto'
                  }}>
                    {stat.displayValue}
                  </div>
                  <div style={{ fontSize: '12px', color: '#d1d5db', lineHeight: '1.2', wordBreak: 'break-word', overflowWrap: 'break-word' }}>{stat.label}</div>
                </div>
                );
              })}
            </div>
            );
          })()}

          {/* Heatmap - positioned at the bottom */}
          {metricVisibility.heatmap && (
            <div style={{ flexShrink: 0, height: '160px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#d1d5db', marginBottom: '6px', lineHeight: '1.2', flexShrink: 0 }}>
                Contribution Heatmap
              </div>
              <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
                <ContributionHeatmapExport data={stats.contributionGraph} year={stats.year} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

