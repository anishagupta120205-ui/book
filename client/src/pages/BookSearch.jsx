import React, { useState, useEffect } from 'react';
import { bookAPI } from '../services/api';
import BookCard from '../components/BookCard';
import { FiSearch, FiFilter } from 'react-icons/fi';
import toast from 'react-hot-toast';

const BookSearch = () => {
  const [query, setQuery] = useState('');
  const [searchType, setSearchType] = useState('all');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // For initial load, show some books
  useEffect(() => {
    const fetchInitial = async () => {
      try {
        setLoading(true);
        const res = await bookAPI.getBooks({ per_page: 12 });
        if (res.data.books) {
          setResults(res.data.books);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchInitial();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    try {
      setLoading(true);
      setHasSearched(true);
      const res = await bookAPI.searchBooks({ q: query, type: searchType, limit: 24 });
      setResults(res.data.results || []);
    } catch (err) {
      toast.error('Search failed');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col pt-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Library Search</h1>
        
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, author, or genre..."
              className="input-field pl-10 py-3 text-lg rounded-xl w-full"
            />
          </div>
          
          <select 
            value={searchType} 
            onChange={(e) => setSearchType(e.target.value)}
            className="input-field sm:w-48 py-3 rounded-xl appearance-none bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM2YjcyODAiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48cG9seWxpbmUgcG9pbnRzPSI2IDkgMTIgMTUgMTggOSIvPjwvc3ZnPg==')] bg-no-repeat bg-[position:right_1rem_center]"
          >
            <option value="all">All Fields</option>
            <option value="title">Title Only</option>
            <option value="author">Author Only</option>
            <option value="genre">Genre Only</option>
          </select>
          
          <button type="submit" className="btn-primary py-3 px-8 rounded-xl" disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
      </div>

      <div className="flex-1 overflow-auto pb-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
          </div>
        ) : results.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-6">
            {results.map((book, i) => (
              <BookCard key={book.book_id} book={book} index={i} />
            ))}
          </div>
        ) : hasSearched ? (
          <div className="text-center py-20 card-glass max-w-md mx-auto">
            <FiSearch className="mx-auto text-4xl text-slate-400 mb-4" />
            <h3 className="text-xl font-bold dark:text-white mb-2">No results found</h3>
            <p className="text-slate-500">Try adjusting your search terms or filters.</p>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default BookSearch;
