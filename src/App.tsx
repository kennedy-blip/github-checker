import React, { useState, useEffect } from 'react';
import { 
  Github, 
  Flame, 
  Trophy, 
  Calendar, 
  Search, 
  RefreshCcw,
  ExternalLink,
  ChevronRight,
  Info,
  Star,
  Code2
} from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import Heatmap from './components/Heatmap';
import { fetchGithubData, calculateStreaks, Contribution, Repository } from './lib/github';

const SAMPLE_USERNAME = 'octocat';

function StatCard({ icon, label, value, subValue }: { icon: React.ReactNode, label: string, value: string, subValue: string }) {
  return (
    <motion.div 
      whileHover={{ y: -2 }}
      className="bg-zinc-900/40 border border-zinc-800 p-6 rounded-2xl"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-zinc-950 rounded-lg border border-zinc-800">
          {icon}
        </div>
        <span className="text-sm font-medium text-zinc-400">{label}</span>
      </div>
      <div className="flex flex-col">
        <span className="text-2xl font-bold text-white">{value}</span>
        <span className="text-xs text-zinc-500 mt-1">{subValue}</span>
      </div>
    </motion.div>
  );
}

function ProjectCard({ repo }: { repo: Repository }) {
  return (
    <motion.a
      href={repo.html_url}
      target="_blank"
      whileHover={{ y: -4, scale: 1.01 }}
      className="bg-zinc-900/40 border border-zinc-800 p-5 rounded-xl hover:border-emerald-500/30 transition-all flex flex-col justify-between"
    >
      <div>
        <div className="flex justify-between items-start mb-3">
          <h4 className="font-bold text-zinc-200 truncate pr-4">{repo.name}</h4>
          <div className="flex items-center gap-1 text-xs text-zinc-500 bg-zinc-950 px-2 py-1 rounded-md">
            <Star size={12} className="text-yellow-500" />
            {repo.stargazers_count}
          </div>
        </div>
        <p className="text-sm text-zinc-500 line-clamp-2 mb-4 h-10">
          {repo.description || "No description provided."}
        </p>
      </div>
      <div className="flex items-center justify-between mt-auto pt-4 border-t border-zinc-800/50">
        <span className="text-xs font-medium text-emerald-500 bg-emerald-500/5 px-2 py-0.5 rounded-full">
          {repo.language || 'Markdown'}
        </span>
        <span className="text-[10px] text-zinc-600">
          Updated {format(new Date(repo.updated_at), 'MMM d, yyyy')}
        </span>
      </div>
    </motion.a>
  );
}

function App() {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<Contribution[]>([]);
  const [repos, setRepos] = useState<Repository[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [stats, setStats] = useState({ currentStreak: 0, maxStreak: 0 });
  const [lastSync, setLastSync] = useState<Date | null>(null);

  const fetchData = async (targetUser: string) => {
    if (!targetUser) return;
    setLoading(true);
    setError(null);
    try {
      const result = await fetchGithubData(targetUser);
      setData(result.contributions);
      setRepos(result.repos);
      setProfile(result.profile);
      setStats(calculateStreaks(result.contributions));
      setLastSync(new Date());
    } catch (err: any) {
      setError(err.message || 'Failed to fetch GitHub data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(SAMPLE_USERNAME);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      fetchData(username.trim());
    }
  };

  const totalContributions = data.reduce((acc, day) => acc + day.count, 0);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-emerald-500/30 pb-20">
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Header Section */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
              GitHub Pulse
            </h1>
            <p className="text-zinc-500 mt-1 flex items-center gap-2">
              <Github size={16} />
              Real-time activity & project tracker
            </p>
          </div>

          <form onSubmit={handleSubmit} className="relative w-full md:w-80 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-emerald-500 transition-colors" size={18} />
            <input
              type="text"
              placeholder="Enter GitHub username..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl py-2.5 pl-10 pr-4 outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all placeholder:text-zinc-600"
            />
            {loading && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <RefreshCcw className="animate-spin text-emerald-500" size={16} />
              </div>
            )}
          </form>
        </header>

        {error && (
          <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-3">
            <Info size={18} />
            {error}
          </div>
        )}

        {/* Profile Summary */}
        {profile && (
          <div className="flex flex-col md:flex-row items-center gap-6 mb-12 bg-zinc-900/30 p-6 rounded-2xl border border-zinc-800/50">
            <img src={profile.avatar_url} alt={profile.login} className="w-20 h-20 rounded-full ring-2 ring-emerald-500/20 shadow-xl" />
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl font-bold">{profile.name || profile.login}</h2>
              <p className="text-zinc-400 text-sm mb-2">{profile.bio}</p>
              <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm text-zinc-500">
                <span>{profile.followers} followers</span>
                <span>•</span>
                <span>{profile.public_repos} projects</span>
                {profile.location && (
                  <>
                    <span>•</span>
                    <span>{profile.location}</span>
                  </>
                )}
              </div>
            </div>
            <a 
              href={profile.html_url} 
              target="_blank" 
              className="px-4 py-2 bg-zinc-100 text-zinc-950 rounded-lg text-sm font-semibold hover:bg-white transition-colors flex items-center gap-2"
            >
              Follow on GitHub <ExternalLink size={14} />
            </a>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <StatCard 
            icon={<Calendar className="text-emerald-500" size={20} />}
            label="Activity (90d)"
            value={totalContributions.toLocaleString()}
            subValue="Tracked public events"
          />
          <StatCard 
            icon={<Flame className="text-orange-500" size={20} />}
            label="Current Streak"
            value={`${stats.currentStreak} days`}
            subValue={stats.currentStreak > 0 ? "Keep it up!" : "Start a new streak!"}
          />
          <StatCard 
            icon={<Trophy className="text-yellow-500" size={20} />}
            label="Max Streak"
            value={`${stats.maxStreak} days`}
            subValue="Recent personal best"
          />
        </div>

        {/* Heatmap Card */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6 md:p-8 mb-12 backdrop-blur-sm">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              Recent Contribution Pulse
              {lastSync && (
                <span className="text-[10px] font-normal text-zinc-500 uppercase tracking-wider ml-2 px-2 py-0.5 bg-zinc-800 rounded-full">
                  Synced {format(lastSync, 'HH:mm')}
                </span>
              )}
            </h3>
            <div className="hidden sm:flex gap-4 text-sm text-zinc-400">
              <button onClick={() => fetchData(profile?.login || SAMPLE_USERNAME)} className="hover:text-white transition-colors flex items-center gap-1.5">
                <RefreshCcw size={14} className={loading ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>
          </div>
          
          {data.length > 0 ? (
            <Heatmap data={data} />
          ) : (
            <div className="h-48 flex items-center justify-center text-zinc-600 border-2 border-dashed border-zinc-800 rounded-xl">
              {loading ? 'Fetching contribution data...' : 'No data available'}
            </div>
          )}
          <p className="mt-6 text-xs text-zinc-500 flex items-center gap-1">
            <Info size={12} />
            Note: Public Events API provides activity for the last 90 days or 300 events.
          </p>
        </div>

        {/* Repositories Section */}
        <div className="mb-12">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Code2 size={24} className="text-emerald-500" />
            Recent Projects
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {repos.map((repo) => (
              <ProjectCard key={repo.id} repo={repo} />
            ))}
          </div>
        </div>

        {/* Footer info */}
        <footer className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12 pt-8 border-t border-zinc-900">
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-zinc-300">Insights</h4>
            <div className="space-y-3">
              {[
                { label: 'Most Active Day', value: 'Wednesday' },
                { label: 'Activity Level', value: totalContributions > 100 ? 'High' : 'Active' },
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center py-2 border-b border-zinc-900/50">
                  <span className="text-zinc-500 text-sm">{item.label}</span>
                  <span className="text-zinc-300 text-sm font-medium">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-emerald-500/5 to-transparent border border-emerald-500/10 rounded-2xl p-6">
            <h4 className="text-sm font-medium text-emerald-400 mb-2">Pro Tip</h4>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Consistently committing small changes daily is more effective for long-term project maintenance than large, infrequent updates.
            </p>
            <button className="mt-4 text-xs font-medium text-emerald-500 flex items-center gap-1 hover:underline">
              Learn more about GitHub workflow <ChevronRight size={12} />
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
