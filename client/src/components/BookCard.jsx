import React from 'react';
import { Link } from 'react-router-dom';
import { FiStar, FiBook, FiExternalLink } from 'react-icons/fi';
import { motion } from 'framer-motion';

const BookCard = ({ book, index }) => {
  // Generate a procedural color based on book ID for the placeholder cover
  const colors = [
    'from-pink-500 to-rose-500',
    'from-blue-500 to-cyan-500',
    'from-teal-500 to-emerald-500',
    'from-violet-500 to-purple-500',
    'from-orange-500 to-amber-500'
  ];
  const colorClass = colors[(book.book_id || index || 0) % colors.length];

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: (index % 10) * 0.05 }}
      whileHover={{ y: -5 }}
      className="card-glass overflow-hidden flex flex-col h-full group"
    >
      {/* Cover Placeholder */}
      <div className={`h-48 relative bg-gradient-to-br ${colorClass} p-4 flex flex-col justify-between`}>
        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30 mix-blend-overlay"></div>
        
        {book.similarity_score && (
          <div className="self-end bg-black/40 backdrop-blur-md text-white text-xs px-2 py-1 rounded-full font-medium flex items-center gap-1 z-10">
            {Math.round(book.similarity_score * 100)}% Match
          </div>
        )}
        
        <div className="mt-auto z-10 text-white drop-shadow-md">
          <h3 className="font-bold text-lg leading-tight line-clamp-2">{book.title}</h3>
          <p className="text-sm opacity-90 line-clamp-1">{book.author}</p>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center gap-4 mb-3 text-sm">
          <div className="flex items-center gap-1 text-amber-500 font-semibold">
            <FiStar className="fill-amber-500" />
            {book.avg_rating.toFixed(2)}
          </div>
          <div className="text-slate-500 dark:text-slate-400 text-xs">
            ({book.num_ratings.toLocaleString()})
          </div>
        </div>

        <div className="flex flex-wrap gap-1 mb-4">
          {book.genres?.slice(0, 3).map(g => (
            <span key={g} className="text-[10px] px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full">
              {g}
            </span>
          ))}
          {(book.genres?.length || 0) > 3 && (
            <span className="text-[10px] px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full">
              +{(book.genres.length - 3)}
            </span>
          )}
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3 mb-4 flex-1">
          {book.description || "No description available."}
        </p>

        <div className="flex gap-2 mt-auto">
          <Link 
            to={`/book/${book.book_id}`} 
            className="flex-1 btn-secondary py-1.5 text-sm text-center flex justify-center items-center gap-1"
          >
            <FiBook /> Details
          </Link>
          {book.url && (
            <a 
              href={book.url} 
              target="_blank" 
              rel="noreferrer"
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg transition-colors flex items-center justify-center"
              title="View on Goodreads"
            >
              <FiExternalLink />
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default BookCard;
