const mlClient = require('../utils/mlClient');

// @desc    Get all books paginated
// @route   GET /api/books
// @access  Public
const getBooks = async (req, res, next) => {
  try {
    const { page = 1, per_page = 20, sort_by = 'avg_rating' } = req.query;
    const { data } = await mlClient.get('/books', {
      params: { page, per_page, sort_by }
    });
    res.json(data);
  } catch (error) {
    next(error);
  }
};

// @desc    Get book by ID
// @route   GET /api/books/:id
// @access  Public
const getBookById = async (req, res, next) => {
  try {
    const { data } = await mlClient.get(`/book/${req.params.id}`);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

// @desc    Get recommendations based on book name
// @route   POST /api/books/recommend
// @access  Public
const getRecommendations = async (req, res, next) => {
  try {
    const { book_name, top_n = 10, genres_filter = null } = req.body;
    
    if (!book_name) {
      res.status(400);
      throw new Error('book_name is required');
    }

    const { data } = await mlClient.post('/recommend', {
      book_name,
      top_n,
      genres_filter
    });
    
    res.json(data);
  } catch (error) {
    next(error);
  }
};

// @desc    Get top rated books
// @route   GET /api/books/top/rated
// @access  Public
const getTopRatedBooks = async (req, res, next) => {
  try {
    const { n = 20, min_ratings = 100 } = req.query;
    const { data } = await mlClient.get('/top-rated', {
      params: { n, min_ratings }
    });
    res.json(data);
  } catch (error) {
    next(error);
  }
};

// @desc    Get popular books
// @route   GET /api/books/top/popular
// @access  Public
const getPopularBooks = async (req, res, next) => {
  try {
    const { n = 20 } = req.query;
    const { data } = await mlClient.get('/popular-books', {
      params: { n }
    });
    res.json(data);
  } catch (error) {
    next(error);
  }
};

// @desc    Get similar books
// @route   GET /api/books/similar/:id
// @access  Public
const getSimilarBooks = async (req, res, next) => {
  try {
    const { n = 10 } = req.query;
    const { data } = await mlClient.get(`/similar/${req.params.id}`, {
      params: { n }
    });
    res.json(data);
  } catch (error) {
    next(error);
  }
};

// @desc    Search books
// @route   GET /api/books/search/query
// @access  Public
const searchBooks = async (req, res, next) => {
  try {
    const { q, type = 'all', limit = 20 } = req.query;
    
    if (!q) {
      res.status(400);
      throw new Error('Search query "q" is required');
    }

    const { data } = await mlClient.get('/search', {
      params: { q, type, limit }
    });
    res.json(data);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all genres
// @route   GET /api/books/categories/genres
// @access  Public
const getGenres = async (req, res, next) => {
  try {
    const { data } = await mlClient.get('/genres');
    res.json(data);
  } catch (error) {
    next(error);
  }
};

// @desc    Get books by genre
// @route   GET /api/books/genre/:genre
// @access  Public
const getBooksByGenre = async (req, res, next) => {
  try {
    const { n = 20 } = req.query;
    const { data } = await mlClient.get(`/books-by-genre/${req.params.genre}`, {
      params: { n }
    });
    res.json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBooks,
  getBookById,
  getRecommendations,
  getTopRatedBooks,
  getPopularBooks,
  getSimilarBooks,
  searchBooks,
  getGenres,
  getBooksByGenre
};
