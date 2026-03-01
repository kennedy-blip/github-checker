import { format, subDays, eachDayOfInterval, isSameDay } from 'date-fns';

export interface Contribution {
  date: string;
  count: number;
}

export interface Repository {
  id: number;
  name: string;
  description: string;
  stargazers_count: number;
  language: string;
  html_url: string;
  updated_at: string;
}

export const fetchGithubData = async (username: string) => {
  try {
    // 1. Fetch User Profile
    const userRes = await fetch(`https://api.github.com/users/${username}`);
    if (!userRes.ok) throw new Error('User not found');
    const profile = await userRes.json();

    // 2. Fetch Repositories
    const reposRes = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=6`);
    const repos: Repository[] = await reposRes.json();

    // 3. Fetch Events for Heatmap (approximate contributions)
    // We fetch multiple pages of events to get better historical data
    const eventsPromises = [1, 2, 3].map(page => 
      fetch(`https://api.github.com/users/${username}/events/public?per_page=100&page=${page}`).then(res => res.json())
    );
    
    const eventsArrays = await Promise.all(eventsPromises);
    const events = eventsArrays.flat();
    
    const counts: Record<string, number> = {};
    events.forEach((event: any) => {
      if (event.created_at) {
        const date = format(new Date(event.created_at), 'yyyy-MM-dd');
        counts[date] = (counts[date] || 0) + 1;
      }
    });

    // Generate full year data
    const end = new Date();
    const start = subDays(end, 364);
    const days = eachDayOfInterval({ start, end });

    const contributions: Contribution[] = days.map(day => {
      const dateStr = format(day, 'yyyy-MM-dd');
      return {
        date: dateStr,
        count: counts[dateStr] || 0
      };
    });

    return { profile, repos, contributions };
  } catch (error) {
    console.error('Error fetching GitHub data:', error);
    throw error;
  }
};

export const calculateStreaks = (contributions: Contribution[]) => {
  let currentStreak = 0;
  let maxStreak = 0;
  let tempStreak = 0;

  // Sort by date ascending to calculate streaks
  const sorted = [...contributions].sort((a, b) => a.date.localeCompare(b.date));

  sorted.forEach((day) => {
    if (day.count > 0) {
      tempStreak++;
      if (tempStreak > maxStreak) maxStreak = tempStreak;
    } else {
      tempStreak = 0;
    }
  });

  // Calculate current streak (working backwards from today)
  const reversed = [...sorted].reverse();
  for (const day of reversed) {
    if (day.count > 0) {
      currentStreak++;
    } else {
      // If the last day with 0 contributions isn't today, the streak might still be active
      // but for simplicity we stop at the first 0
      if (isSameDay(new Date(day.date), new Date())) continue;
      break;
    }
  }

  return { currentStreak, maxStreak };
};
