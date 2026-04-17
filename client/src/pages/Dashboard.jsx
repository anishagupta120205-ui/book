import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookAPI } from '../services/api';
import BookCard from '../components/BookCard';
import { FiTrendingUp, FiStar, FiClock } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [topRated, setTopRated] = useState([]);
  const [popular, setPopular] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [topRes, popRes] = await Promise.all([
          bookAPI.getTopRated({ n: 6, min_ratings: 1000 }),
          bookAPI.getPopular({ n: 6 })
        ]);
        
        // ML service returns { books: [] }
        setTopRated(topRes.data.books || []);
        setPopular(popRes.data.books || []);
      } catch (err) {
        toast.error('Failed to load dashboard data. Is the backend running?');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
          <p className="text-slate-500 mt-1">Welcome back! Here's what's trending.</p>
        </div>
        <Link to="/recommend" className="btn-primary">Get Personal Recommendations</Link>
      </div>

      {/* Top Rated Section */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <FiStar className="text-amber-500 text-xl" />
          <h2 className="text-xl font-bold dark:text-white">Highest Rated Books</h2>
          <Link to="/search" className="ml-auto text-sm text-primary-500 hover:underline">View all</Link>
        </div>
        
        {topRated.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {topRated.map((book, i) => (
              <BookCard key={`top-${book.book_id}`} book={book} index={i} />
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-slate-500 card-glass">No books found. Please train the model.</div>
        )}
      </section>

      {/* Popular Section */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <FiTrendingUp className="text-blue-500 text-xl" />
          <h2 className="text-xl font-bold dark:text-white">Most Popular Books</h2>
        </div>
        
        {popular.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {popular.map((book, i) => (
              <BookCard key={`pop-${book.book_id}`} book={book} index={i} />
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-slate-500 card-glass">No books found.</div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
