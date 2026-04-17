import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { bookAPI } from '../services/api';
import BookCard from '../components/BookCard';
import { FiStar, FiArrowLeft, FiExternalLink, FiClock, FiHeart } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const BookDetail = () => {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [similarBooks, setSimilarBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookData = async () => {
      try {
        setLoading(true);
        // Get book details
        const bookRes = await bookAPI.getBook(id);
        setBook(bookRes.data);

        // Get similar books using recommendation engine
        if (bookRes.data?.title) {
          try {
            const similarRes = await bookAPI.getRecommendations({ 
              book_name: bookRes.data.title, 
              top_n: 6 
            });
            setSimilarBooks(similarRes.data.recommendations || []);
          } catch (e) {
            console.error("Could not fetch similar books", e);
          }
        }
      } catch (err) {
        toast.error('Failed to load book details');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchBookData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-2xl font-bold dark:text-white">Book not found</h2>
        <Link to="/search" className="mt-4 block text-primary-500 hover:underline">Return to search</Link>
      </div>
    );
  }

  // Generate color based on book ID
  const colors = [
    'from-pink-500 to-rose-500',
    'from-blue-500 to-cyan-500',
    'from-teal-500 to-emerald-500',
    'from-violet-500 to-purple-500',
    'from-orange-500 to-amber-500'
  ];
  const colorClass = colors[(book.book_id || 0) % colors.length];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-6xl mx-auto pb-12"
    >
      <Link to={-1} className="inline-flex items-center gap-2 text-slate-500 hover:text-primary-600 mb-6 transition-colors">
        <FiArrowLeft /> Back
      </Link>

      <div className="flex flex-col md:flex-row gap-8 mb-12">
        {/* Cover side */}
        <div className="w-full md:w-1/3 lg:w-1/4">
          <div className={`w-full aspect-[2/3] rounded-2xl bg-gradient-to-br ${colorClass} relative shadow-xl overflow-hidden`}>
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30 mix-blend-overlay"></div>
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white p-4">
              <h1 className="text-2xl md:text-3xl font-bold mb-4 drop-shadow-lg">{book.title}</h1>
              <p className="text-lg opacity-90">{book.author}</p>
            </div>
          </div>
          
          <div className="flex gap-2 mt-4">
            <button className="flex-1 btn-primary py-3 flex justify-center items-center gap-2" onClick={() => toast.success("Added to Favorites (Demo)")}>
              <FiHeart /> Favorite
            </button>
            {book.url && (
              <a href={book.url} target="_blank" rel="noreferrer" className="flex-1 btn-secondary py-3 flex justify-center items-center gap-2">
                Goodreads <FiExternalLink />
              </a>
            )}
          </div>
        </div>

        {/* Info side */}
        <div className="w-full md:w-2/3 lg:w-3/4 flex flex-col">
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-2">{book.title}</h1>
          <h2 className="text-xl text-slate-600 dark:text-slate-300 mb-6">by <span className="font-semibold text-slate-800 dark:text-slate-200">{book.author}</span></h2>

          <div className="flex flex-wrap items-center gap-6 mb-8 p-4 card-glass inline-flex w-fit">
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-500 flex items-center justify-center gap-1">
                {book.avg_rating.toFixed(2)} <FiStar className="fill-amber-500 text-lg" />
              </div>
              <div className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Average Rating</div>
            </div>
            <div className="w-px h-10 bg-slate-200 dark:bg-slate-700"></div>
            <div className="text-center">
              <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                {(book.num_ratings / 1000).toFixed(1)}k
              </div>
              <div className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Reviews</div>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <FiClock className="text-primary-500" /> Synopsis
            </h3>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl text-lg">
              {book.description || "No description currently available for this title."}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">Genres & Categories</h3>
            <div className="flex flex-wrap gap-2">
              {book.genres?.map(g => (
                <Link to={`/search?q=${g}`} key={g} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg transition-colors text-sm font-medium">
                  {g}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Similar Books Section */}
      {similarBooks.length > 0 && (
        <div className="mt-16 pt-10 border-t border-slate-200 dark:border-slate-800">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Similar Books You Might Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {similarBooks.map((b, i) => (
              <BookCard key={`sim-${b.book_id}`} book={b} index={i} />
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default BookDetail;
