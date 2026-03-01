import React, { useState } from 'react';
import { 
  format, 
  eachDayOfInterval, 
  startOfWeek, 
  isSameMonth, 
  startOfMonth
} from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { Contribution } from '../lib/github';

interface HeatmapProps {
  data: Contribution[];
}

const getColorClass = (count: number) => {
  if (count === 0) return 'bg-zinc-800';
  if (count < 3) return 'bg-emerald-900';
  if (count < 6) return 'bg-emerald-700';
  if (count < 9) return 'bg-emerald-500';
  return 'bg-emerald-400';
};

const Heatmap: React.FC<HeatmapProps> = ({ data }) => {
  const [hoveredDay, setHoveredDay] = useState<Contribution | null>(null);

  // Group data into weeks for the grid
  const weeks: Contribution[][] = [];
  let currentWeek: Contribution[] = [];

  // Align start to the beginning of the week (Sunday)
  const startDate = startOfWeek(new Date(data[0].date));
  const endDate = new Date(data[data.length - 1].date);
  
  // Fill in any missing leading days to align the grid
  const totalDays = eachDayOfInterval({ start: startDate, end: endDate });
  
  totalDays.forEach((day) => {
    const dateStr = format(day, 'yyyy-MM-dd');
    const contribution = data.find(d => d.date === dateStr) || { date: dateStr, count: 0 };
    
    currentWeek.push(contribution);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  });
  if (currentWeek.length > 0) weeks.push(currentWeek);

  // Get month labels
  const monthLabels: { label: string; index: number }[] = [];
  weeks.forEach((week, i) => {
    const firstDayOfWeek = new Date(week[0].date);
    if (isSameMonth(firstDayOfWeek, startOfMonth(firstDayOfWeek)) || i === 0) {
      const label = format(firstDayOfWeek, 'MMM');
      if (!monthLabels.find(l => l.label === label)) {
        monthLabels.push({ label, index: i });
      }
    }
  });

  return (
    <div className="flex flex-col items-start w-full overflow-x-auto pb-4 scrollbar-hide">
      <div className="flex text-[10px] text-zinc-500 mb-2 ml-8 h-4 relative w-full">
        {monthLabels.map((m, i) => (
          <div 
            key={i} 
            className="absolute" 
            style={{ left: `${m.index * 14}px` }}
          >
            {m.label}
          </div>
        ))}
      </div>

      <div className="flex gap-1">
        <div className="flex flex-col gap-1 text-[10px] text-zinc-500 mt-1 w-7">
          <span>Mon</span>
          <span className="mt-2">Wed</span>
          <span className="mt-2">Fri</span>
        </div>
        
        <div className="flex gap-1">
          {weeks.map((week, weekIdx) => (
            <div key={weekIdx} className="flex flex-col gap-1">
              {week.map((day, dayIdx) => (
                <div
                  key={dayIdx}
                  className={cn(
                    "w-3 h-3 rounded-sm transition-colors duration-200 cursor-pointer relative group",
                    getColorClass(day.count)
                  )}
                  onMouseEnter={() => setHoveredDay(day)}
                  onMouseLeave={() => setHoveredDay(null)}
                >
                  <AnimatePresence>
                    {hoveredDay === day && (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 pointer-events-none"
                      >
                        <div className="bg-zinc-900 border border-zinc-700 text-white text-[10px] px-2 py-1 rounded shadow-xl whitespace-nowrap">
                          <span className="font-bold">{day.count} contributions</span> on {format(new Date(day.date), 'MMM d, yyyy')}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      
      <div className="flex items-center gap-2 mt-4 text-[10px] text-zinc-400 self-end">
        <span>Less</span>
        <div className="w-3 h-3 bg-zinc-800 rounded-sm" />
        <div className="w-3 h-3 bg-emerald-900 rounded-sm" />
        <div className="w-3 h-3 bg-emerald-700 rounded-sm" />
        <div className="w-3 h-3 bg-emerald-500 rounded-sm" />
        <div className="w-3 h-3 bg-emerald-400 rounded-sm" />
        <span>More</span>
      </div>
    </div>
  );
};

export default Heatmap;
