import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { FiBook, FiUsers, FiTag, FiStar } from 'react-icons/fi';
import toast from 'react-hot-toast';

const COLORS = ['#14b8a6', '#3b82f6', '#8b5cf6', '#f43f5e', '#f59e0b', '#10b981'];

const Analytics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await adminAPI.getStats();
        setStats(data);
      } catch (err) {
        toast.error('Failed to load analytics.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (!stats || !stats.metrics?.model_trained) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-2xl font-bold dark:text-white">No Data Available</h2>
        <p className="text-slate-500 mt-2">The model has not been trained yet. Please upload a dataset to view analytics.</p>
      </div>
    );
  }

  const ds = stats.metrics.dataset_stats;
  
  // Format data for charts
  const ratingData = Object.entries(ds.rating_distribution || {}).map(([key, value]) => ({
    name: `${key} Stars`,
    value
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-dark-surface p-3 border border-slate-200 dark:border-slate-700 shadow-xl rounded-lg">
          <p className="font-bold dark:text-white">{`${label}`}</p>
          <p className="text-primary-600">{`${payload[0].value.toLocaleString()} books`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Dataset Analytics</h1>
        <p className="text-slate-500 mt-1">Insights and statistics from the multi-genre recommendation database.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card-glass p-6 flex items-center gap-4">
          <div className="w-14 h-14 bg-primary-100 dark:bg-primary-900/30 text-primary-500 rounded-2xl flex items-center justify-center text-2xl">
            <FiBook />
          </div>
          <div>
            <div className="text-sm text-slate-500 dark:text-slate-400 font-medium">Total Books</div>
            <div className="text-2xl font-bold dark:text-white text-slate-800">{ds.total_books?.toLocaleString()}</div>
          </div>
        </div>
        
        <div className="card-glass p-6 flex items-center gap-4">
          <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 text-blue-500 rounded-2xl flex items-center justify-center text-2xl">
            <FiUsers />
          </div>
          <div>
            <div className="text-sm text-slate-500 dark:text-slate-400 font-medium">Authors</div>
            <div className="text-2xl font-bold dark:text-white text-slate-800">{ds.total_authors?.toLocaleString()}</div>
          </div>
        </div>
        
        <div className="card-glass p-6 flex items-center gap-4">
          <div className="w-14 h-14 bg-purple-100 dark:bg-purple-900/30 text-purple-500 rounded-2xl flex items-center justify-center text-2xl">
            <FiTag />
          </div>
          <div>
            <div className="text-sm text-slate-500 dark:text-slate-400 font-medium">Unique Genres</div>
            <div className="text-2xl font-bold dark:text-white text-slate-800">{ds.total_genres?.toLocaleString()}</div>
          </div>
        </div>
        
        <div className="card-glass p-6 flex items-center gap-4">
          <div className="w-14 h-14 bg-amber-100 dark:bg-amber-900/30 text-amber-500 rounded-2xl flex items-center justify-center text-2xl">
            <FiStar />
          </div>
          <div>
            <div className="text-sm text-slate-500 dark:text-slate-400 font-medium">Avg Book Rating</div>
            <div className="text-2xl font-bold dark:text-white text-slate-800">{ds.avg_rating_mean} / 5.0</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Top Genres Chart */}
        <div className="card-glass p-6">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Top 10 Genres</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ds.top_genres?.slice(0, 10)} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" opacity={0.2} />
                <XAxis type="number" hide />
                <YAxis dataKey="genre" type="category" width={100} axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" fill="#14b8a6" radius={[0, 4, 4, 0]}>
                  {ds.top_genres?.slice(0, 10).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Rating Distribution */}
        <div className="card-glass p-6">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Rating Distribution</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ratingData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({name, percent}) => `${name} (${(percent * 100).toFixed(0)}%)`}
                >
                  {ratingData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      {/* Top Authors */}
      <div className="card-glass p-6 overflow-hidden">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Most Prolific Authors</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b dark:border-slate-700 text-slate-500 dark:text-slate-400">
                <th className="pb-3 font-semibold">Author</th>
                <th className="pb-3 font-semibold text-right">Books Count</th>
                <th className="pb-3 font-semibold text-right">Average Rating</th>
                <th className="pb-3 font-semibold text-right">Total Reviews</th>
              </tr>
            </thead>
            <tbody>
              {stats.authors?.slice(0, 10).map((author, i) => (
                <tr key={i} className="border-b dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="py-3 font-medium text-slate-900 dark:text-white">{author.author}</td>
                  <td className="py-3 text-right">{author.book_count}</td>
                  <td className="py-3 text-right flex items-center justify-end gap-1">
                    {author.avg_rating.toFixed(2)} <FiStar className="text-amber-500" />
                  </td>
                  <td className="py-3 text-right text-slate-500">{author.total_ratings.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
