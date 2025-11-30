'use client';

interface ContributionHeatmapProps {
  data: Array<{ date: string; count: number }>;
  year: number;
}

export default function ContributionHeatmap({ data, year }: ContributionHeatmapProps) {
  // Create a map for quick lookup
  const contributionMap = new Map<string, number>();
  data.forEach(({ date, count }) => {
    contributionMap.set(date, count);
  });

  // Get max count for better color distribution
  const maxCount = Math.max(...data.map(d => d.count), 1);

  // Get the start of the year (set to midnight UTC)
  const yearStart = new Date(Date.UTC(year, 0, 1, 0, 0, 0, 0));
  const today = new Date();
  const yearEnd = today.getFullYear() === year 
    ? new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate(), 23, 59, 59, 999))
    : new Date(Date.UTC(year, 11, 31, 23, 59, 59, 999));
  
  // Calculate weeks - GitHub style: weeks start on Sunday
  const weeks: Array<Array<{ date: Date; count: number }>> = [];
  
  // Find the first Sunday of the year (or the Sunday before Jan 1)
  let currentDate = new Date(yearStart);
  const firstDayOfWeek = currentDate.getUTCDay(); // 0 = Sunday, 1 = Monday, etc.
  
  // Go back to the Sunday of the week containing Jan 1
  currentDate.setUTCDate(currentDate.getUTCDate() - firstDayOfWeek);
  
  // Build weeks until we've covered the entire year
  while (currentDate <= yearEnd || weeks.length === 0 || weeks[weeks.length - 1].some(d => d.date <= yearEnd)) {
    const week: Array<{ date: Date; count: number }> = [];
    for (let day = 0; day < 7; day++) {
      const date = new Date(currentDate);
      // Format date as YYYY-MM-DD in UTC
      const year = date.getUTCFullYear();
      const month = String(date.getUTCMonth() + 1).padStart(2, '0');
      const dayOfMonth = String(date.getUTCDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${dayOfMonth}`;
      
      const count = contributionMap.get(dateStr) || 0;
      week.push({ date: new Date(date), count });
      currentDate.setUTCDate(currentDate.getUTCDate() + 1);
    }
    weeks.push(week);
    
    // Stop if we've passed the year end and completed a full week
    if (currentDate > yearEnd && currentDate.getUTCDay() === 0) {
      break;
    }
    
    // Safety check to prevent infinite loops
    if (weeks.length > 60) {
      break;
    }
  }

  const getColor = (count: number): string => {
    if (count === 0) return '#1f2937';
    const intensity = count / maxCount;
    if (intensity < 0.2) return '#0e4429';
    if (intensity < 0.4) return '#006d32';
    if (intensity < 0.6) return '#26a641';
    if (intensity < 0.8) return '#39d353';
    return '#40c463';
  };

  const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div className="w-full bg-gray-800/30 rounded-lg p-3 border border-gray-700/30 flex flex-col" style={{ height: '190px' }}>
      <div className="flex items-start gap-1.5 flex-1 min-h-0">
        {/* Heatmap */}
        <div className="flex-1 min-w-0 flex flex-col h-full">
          {/* Month labels */}
          <div className="flex gap-1.5 mb-1 h-4 ml-5">
            {weeks.map((week, weekIdx) => {
              const firstDay = week[0].date;
              // Show month label on the first Sunday of each month (or the Sunday that starts the week containing the 1st)
              if (firstDay.getUTCDate() <= 7 && firstDay.getUTCDay() === 0) {
                return (
                  <div 
                    key={weekIdx} 
                    className="text-[10px] text-gray-400 leading-none font-medium flex-1 min-w-0"
                    style={{ textAlign: 'left' }}
                  >
                    {monthLabels[firstDay.getMonth()]}
                  </div>
                );
              }
              return <div key={weekIdx} className="flex-1 min-w-0"></div>;
            })}
          </div>

          {/* Grid with day labels */}
          <div className="flex gap-1.5 items-stretch flex-1 min-h-0">
            {/* Day labels */}
            <div className="flex flex-col gap-1.5 pt-0.5 justify-between">
              {['', 'Mon', '', 'Wed', '', 'Fri', ''].map((label, idx) => (
                <div 
                  key={idx} 
                  className="flex-1 text-[9px] text-gray-500 leading-none flex items-center"
                  style={{ width: '18px', textAlign: 'right', paddingRight: '2px', justifyContent: 'flex-end' }}
                >
                  {label}
                </div>
              ))}
            </div>

            {/* Grid */}
            <div className="flex gap-1.5 flex-1 min-w-0">
              {weeks.map((week, weekIdx) => (
                <div key={weekIdx} className="flex flex-col gap-1.5 flex-1 min-w-0">
                  {week.map((day, dayIdx) => {
                    // Format date as YYYY-MM-DD in UTC
                    const year = day.date.getUTCFullYear();
                    const month = String(day.date.getUTCMonth() + 1).padStart(2, '0');
                    const dayOfMonth = String(day.date.getUTCDate()).padStart(2, '0');
                    const dateStr = `${year}-${month}-${dayOfMonth}`;
                    const count = contributionMap.get(dateStr) || day.count || 0;
                    const isInYear = day.date >= yearStart && day.date <= yearEnd;
                    
                    return (
                      <div
                        key={`${weekIdx}-${dayIdx}`}
                        className="rounded-[2px] flex-1"
                        style={{
                          aspectRatio: '1',
                          minHeight: 0,
                          backgroundColor: isInYear ? getColor(count) : '#1f2937',
                          opacity: isInYear ? 1 : 0.3,
                          border: isInYear && count > 0 ? '1px solid rgba(255, 255, 255, 0.1)' : 'none',
                        }}
                        title={`${dateStr}: ${count} contribution${count !== 1 ? 's' : ''}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

