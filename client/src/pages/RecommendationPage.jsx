import React, { useState } from 'react';
import { bookAPI } from '../services/api';
import BookCard from '../components/BookCard';
import { FiTarget, FiSearch, FiSliders } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const RecommendationPage = () => {
  const [bookName, setBookName] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [queryBook, setQueryBook] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleRecommend = async (e) => {
    e.preventDefault();
    if (!bookName.trim()) return;

    try {
      setLoading(true);
      setHasSearched(true);
      // Ensure we pass book_name and top_n according to the swagger spec
      const res = await bookAPI.getRecommendations({ book_name: bookName, top_n: 12 });
      
      if (res.data.recommendations) {
        setRecommendations(res.data.recommendations);
        setQueryBook(res.data.query_book);
      }
    } catch (err) {
      if (err.response?.status === 404) {
        toast.error("Book not found in dataset. Try another title.");
      } else {
        toast.error('Failed to get recommendations.');
      }
      setRecommendations([]);
      setQueryBook(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="max-w-3xl mx-auto w-full text-center mb-10 pt-8">
        <div className="inline-flex items-center justify-center p-3 bg-primary-100 dark:bg-primary-900/30 text-primary-600 rounded-2xl mb-4">
          <FiTarget size={28} />
        </div>
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
          AI Book Matchmaker
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-lg">
          Enter a book you love, and our hybrid recommendation engine will find your next favorite read based on content, genres, and ratings.
        </p>
      </div>

      <div className="max-w-2xl mx-auto w-full mb-12 relative z-10">
        <form onSubmit={handleRecommend} className="relative shadow-2xl rounded-2xl">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <FiSearch className="h-6 w-6 text-slate-400" />
          </div>
          <input
            type="text"
            value={bookName}
            onChange={(e) => setBookName(e.target.value)}
            className="block w-full pl-12 pr-32 py-5 border border-slate-200 dark:border-slate-700 rounded-2xl leading-5 bg-white dark:bg-dark-surface text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-lg shadow-sm"
            placeholder="e.g. Harry Potter, The Hobbit, 1984..."
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute inset-y-2 right-2 px-6 bg-primary-500 hover:bg-primary-600 text-white font-medium rounded-xl transition-colors disabled:opacity-70 disabled:cursor-wait"
          >
            {loading ? 'Thinking...' : 'Recommend'}
          </button>
        </form>
      </div>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="relative w-24 h-24 mb-4">
            <div className="absolute inset-0 rounded-full border-t-4 border-primary-500 animate-spin"></div>
            <div className="absolute inset-2 rounded-full border-r-4 border-blue-500 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
          </div>
          <p className="text-primary-600 font-medium animate-pulse">Analyzing multi-genre dimensions...</p>
        </div>
      ) : recommendations.length > 0 ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-1"
        >
          {queryBook && (
            <div className="mb-8 p-4 bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/30 rounded-xl inline-block">
              <span className="text-sm text-slate-500 dark:text-slate-400">Because you liked:</span>
              <h3 className="text-lg font-bold text-primary-700 dark:text-primary-400">{queryBook.title} by {queryBook.author}</h3>
            </div>
          )}
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-6 pb-12">
            {recommendations.map((book, i) => (
              <BookCard key={book.book_id} book={book} index={i} />
            ))}
          </div>
        </motion.div>
      ) : hasSearched && !loading ? (
        <div className="text-center py-12 text-slate-500">
          No recommendations found. Try a different book title.
        </div>
      ) : null}
      
      {/* Background decoration */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary-400/5 rounded-full blur-[100px] -z-10 pointer-events-none"></div>
    </div>
  );
};

export default RecommendationPage;
