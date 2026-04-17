const express = require('express');
const router = express.Router();
const {
  getBooks,
  getBookById,
  getRecommendations,
  getTopRatedBooks,
  getPopularBooks,
  getSimilarBooks,
  searchBooks,
  getGenres,
  getBooksByGenre
} = require('../controllers/bookController');

/**
 * @swagger
 * tags:
 *   name: Books
 *   description: Book queries and recommendations
 */

/**
 * @swagger
 * /api/books:
 *   get:
 *     summary: Returns a list of books
 *     tags: [Books]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: per_page
 *         schema:
 *           type: integer
 *         description: Books per page
 *     responses:
 *       200:
 *         description: A paginated list of books.
 */
router.route('/').get(getBooks);

/**
 * @swagger
 * /api/books/recommend:
 *   post:
 *     summary: Get book recommendations based on a title
 *     tags: [Books]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               book_name:
 *                 type: string
 *               top_n:
 *                 type: integer
 *     responses:
 *       200:
 *         description: List of recommendations.
 */
router.route('/recommend').post(getRecommendations);

/**
 * @swagger
 * /api/books/top/rated:
 *   get:
 *     summary: Get top-rated books
 *     tags: [Books]
 *     responses:
 *       200:
 *         description: Top rated books.
 */
router.route('/top/rated').get(getTopRatedBooks);

/**
 * @swagger
 * /api/books/top/popular:
 *   get:
 *     summary: Get most popular books (by number of ratings)
 *     tags: [Books]
 *     responses:
 *       200:
 *         description: Popular books.
 */
router.route('/top/popular').get(getPopularBooks);

/**
 * @swagger
 * /api/books/search/query:
 *   get:
 *     summary: Search for books
 *     tags: [Books]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         required: true
 *         description: Search query
 *     responses:
 *       200:
 *         description: Search results.
 */
router.route('/search/query').get(searchBooks);

/**
 * @swagger
 * /api/books/categories/genres:
 *   get:
 *     summary: Get all genres available
 *     tags: [Books]
 *     responses:
 *       200:
 *         description: List of genres.
 */
router.route('/categories/genres').get(getGenres);

/**
 * @swagger
 * /api/books/genre/{genre}:
 *   get:
 *     summary: Get books by genre
 *     tags: [Books]
 *     parameters:
 *       - in: path
 *         name: genre
 *         schema:
 *           type: string
 *         required: true
 *     responses:
 *       200:
 *         description: Books matching genre.
 */
router.route('/genre/:genre').get(getBooksByGenre);

/**
 * @swagger
 * /api/books/similar/{id}:
 *   get:
 *     summary: Get similar books to a specific book
 *     tags: [Books]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *     responses:
 *       200:
 *         description: List of similar books.
 */
router.route('/similar/:id').get(getSimilarBooks);

/**
 * @swagger
 * /api/books/{id}:
 *   get:
 *     summary: Get a book by its ID
 *     tags: [Books]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *     responses:
 *       200:
 *         description: Book details.
 */
router.route('/:id').get(getBookById);

module.exports = router;
