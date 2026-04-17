"""
Recommendation Engine - Core ML Logic
Implements Content-Based Filtering with TF-IDF + Cosine Similarity
and Hybrid Scoring with popularity and rating boosting.
"""
import os
import joblib
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from scipy.sparse import save_npz, load_npz
from .config import SAVED_MODELS_DIR, MAX_FEATURES_TFIDF, TOP_N_DEFAULT
from .data_processor import load_and_process_data, get_all_genres, get_dataset_stats


class RecommendationEngine:
    """Hybrid Book Recommendation Engine."""

    def __init__(self):
        self.df = None
        self.tfidf_vectorizer = None
        self.tfidf_matrix = None
        self.cosine_sim = None
        self.is_trained = False
        self.model_stats = {}

    def _paths(self):
        return {
            "data": os.path.join(SAVED_MODELS_DIR, "processed_data.pkl"),
            "vectorizer": os.path.join(SAVED_MODELS_DIR, "tfidf_vectorizer.pkl"),
            "tfidf_matrix": os.path.join(SAVED_MODELS_DIR, "tfidf_matrix.npz"),
            "cosine_sim": os.path.join(SAVED_MODELS_DIR, "cosine_sim.npy"),
            "stats": os.path.join(SAVED_MODELS_DIR, "model_stats.pkl"),
        }

    def train(self, filepath: str = None) -> dict:
        """
        Train the recommendation model.
        1. Load and preprocess data
        2. Build TF-IDF matrix
        3. Compute cosine similarity
        4. Save all artifacts
        """
        # Load and process data
        self.df = load_and_process_data(filepath)

        # Build TF-IDF Vectorizer
        self.tfidf_vectorizer = TfidfVectorizer(
            max_features=MAX_FEATURES_TFIDF,
            stop_words='english',
            ngram_range=(1, 2),
            min_df=2,
            max_df=0.95,
            sublinear_tf=True
        )

        self.tfidf_matrix = self.tfidf_vectorizer.fit_transform(self.df['combined_text'])

        # Compute cosine similarity (for datasets <= 15k, full matrix is feasible)
        if len(self.df) <= 15000:
            self.cosine_sim = cosine_similarity(self.tfidf_matrix, self.tfidf_matrix)
        else:
            # For larger datasets, we compute on-the-fly
            self.cosine_sim = None

        # Collect stats
        self.model_stats = {
            "total_books": len(self.df),
            "vocabulary_size": len(self.tfidf_vectorizer.vocabulary_),
            "tfidf_shape": self.tfidf_matrix.shape,
            "dataset_stats": get_dataset_stats(self.df),
        }

        # Save artifacts
        self._save_model()
        self.is_trained = True

        return {
            "status": "success",
            "message": "Model trained successfully",
            "stats": {
                "total_books": self.model_stats["total_books"],
                "vocabulary_size": self.model_stats["vocabulary_size"],
                "tfidf_shape": list(self.model_stats["tfidf_shape"]),
            }
        }

    def _save_model(self):
        """Save trained model artifacts."""
        paths = self._paths()
        os.makedirs(SAVED_MODELS_DIR, exist_ok=True)
        joblib.dump(self.df, paths["data"])
        joblib.dump(self.tfidf_vectorizer, paths["vectorizer"])
        save_npz(paths["tfidf_matrix"], self.tfidf_matrix)
        if self.cosine_sim is not None:
            np.save(paths["cosine_sim"], self.cosine_sim)
        joblib.dump(self.model_stats, paths["stats"])

    def load_model(self) -> bool:
        """Load pre-trained model artifacts."""
        paths = self._paths()
        try:
            if all(os.path.exists(paths[k]) for k in ["data", "vectorizer", "tfidf_matrix"]):
                self.df = joblib.load(paths["data"])
                self.tfidf_vectorizer = joblib.load(paths["vectorizer"])
                self.tfidf_matrix = load_npz(paths["tfidf_matrix"])
                if os.path.exists(paths["cosine_sim"]):
                    self.cosine_sim = np.load(paths["cosine_sim"])
                if os.path.exists(paths["stats"]):
                    self.model_stats = joblib.load(paths["stats"])
                self.is_trained = True
                return True
        except Exception as e:
            print(f"Error loading model: {e}")
        return False

    def _get_similarity_scores(self, idx: int) -> np.ndarray:
        """Get similarity scores for a given book index."""
        if self.cosine_sim is not None:
            return self.cosine_sim[idx]
        else:
            # Compute on-the-fly for large datasets
            book_vector = self.tfidf_matrix[idx]
            return cosine_similarity(book_vector, self.tfidf_matrix).flatten()

    def _hybrid_score(self, sim_score: float, avg_rating: float, num_ratings: int, max_ratings: int) -> float:
        """
        Compute hybrid recommendation score combining:
        - Content similarity (60%)
        - Normalized rating (25%)
        - Popularity score (15%)
        """
        rating_norm = avg_rating / 5.0
        popularity_norm = np.log1p(num_ratings) / np.log1p(max_ratings) if max_ratings > 0 else 0
        return 0.60 * sim_score + 0.25 * rating_norm + 0.15 * popularity_norm

    def recommend(self, book_name: str, top_n: int = TOP_N_DEFAULT, genres_filter: list = None) -> dict:
        """
        Get book recommendations based on a book title.
        Uses hybrid scoring: content similarity + rating + popularity.
        """
        if not self.is_trained or self.df is None:
            return {"error": "Model not trained. Please train the model first."}

        # Find the book by fuzzy matching
        book_name_lower = book_name.lower().strip()
        matches = self.df[self.df['title_clean'].str.contains(book_name_lower, na=False)]

        if matches.empty:
            # Try partial matching
            words = book_name_lower.split()
            for word in words:
                if len(word) > 2:
                    matches = self.df[self.df['title_clean'].str.contains(word, na=False)]
                    if not matches.empty:
                        break

        if matches.empty:
            return {
                "error": f"Book '{book_name}' not found in the dataset.",
                "suggestions": self._search_books(book_name, limit=5)
            }

        # Use the best match (first one)
        idx = matches.index[0]
        matched_book = self._format_book(idx)

        # Get similarity scores
        sim_scores = self._get_similarity_scores(idx)
        max_ratings = self.df['num_ratings'].max()

        # Compute hybrid scores for all books
        scores = []
        for i in range(len(self.df)):
            if i == idx:
                continue
            hybrid = self._hybrid_score(
                sim_scores[i],
                self.df.iloc[i]['avg_rating'],
                self.df.iloc[i]['num_ratings'],
                max_ratings
            )
            scores.append((i, hybrid, sim_scores[i]))

        # Sort by hybrid score
        scores.sort(key=lambda x: x[1], reverse=True)

        # Apply genre filter if specified
        recommendations = []
        for i, hybrid, sim in scores:
            if len(recommendations) >= top_n:
                break

            book = self.df.iloc[i]
            if genres_filter:
                book_genres = [g.lower() for g in book['genres']]
                if not any(gf.lower() in book_genres for gf in genres_filter):
                    continue

            rec = self._format_book(i)
            rec['similarity_score'] = round(float(sim), 4)
            rec['hybrid_score'] = round(float(hybrid), 4)
            recommendations.append(rec)

        return {
            "query_book": matched_book,
            "recommendations": recommendations,
            "total_results": len(recommendations)
        }

    def _format_book(self, idx: int) -> dict:
        """Format a book record as a dict."""
        book = self.df.iloc[idx]
        return {
            "book_id": int(book['book_id']),
            "title": str(book['title']),
            "author": str(book['author']),
            "description": str(book['description'])[:500],
            "genres": book['genres'] if isinstance(book['genres'], list) else [],
            "avg_rating": round(float(book['avg_rating']), 2),
            "num_ratings": int(book['num_ratings']),
            "url": str(book['url']),
        }

    def _search_books(self, query: str, limit: int = 10) -> list:
        """Search books by title or author."""
        query_lower = query.lower().strip()
        mask = (
            self.df['title_clean'].str.contains(query_lower, na=False) |
            self.df['author_clean'].str.contains(query_lower, na=False)
        )
        results = self.df[mask].head(limit)
        return [self._format_book(idx) for idx in results.index]

    def search(self, query: str, search_type: str = "all", limit: int = 20) -> list:
        """
        Search books by query string.
        search_type: 'title', 'author', 'genre', 'all'
        """
        if not self.is_trained or self.df is None:
            return []

        query_lower = query.lower().strip()

        if search_type == "title":
            mask = self.df['title_clean'].str.contains(query_lower, na=False)
        elif search_type == "author":
            mask = self.df['author_clean'].str.contains(query_lower, na=False)
        elif search_type == "genre":
            mask = self.df['genres_str'].str.lower().str.contains(query_lower, na=False)
        else:
            mask = (
                self.df['title_clean'].str.contains(query_lower, na=False) |
                self.df['author_clean'].str.contains(query_lower, na=False) |
                self.df['genres_str'].str.lower().str.contains(query_lower, na=False)
            )

        results = self.df[mask].head(limit)
        return [self._format_book(idx) for idx in results.index]

    def get_top_rated(self, n: int = 20, min_ratings: int = 100) -> list:
        """Get top rated books with minimum number of ratings."""
        if not self.is_trained or self.df is None:
            return []

        filtered = self.df[self.df['num_ratings'] >= min_ratings]
        top = filtered.nlargest(n, 'avg_rating')
        return [self._format_book(idx) for idx in top.index]

    def get_popular(self, n: int = 20) -> list:
        """Get most popular books by number of ratings."""
        if not self.is_trained or self.df is None:
            return []

        top = self.df.nlargest(n, 'num_ratings')
        return [self._format_book(idx) for idx in top.index]

    def get_book_by_id(self, book_id: int) -> dict:
        """Get a single book by its ID."""
        if not self.is_trained or self.df is None:
            return None

        match = self.df[self.df['book_id'] == book_id]
        if match.empty:
            return None
        return self._format_book(match.index[0])

    def get_books_by_genre(self, genre: str, n: int = 20) -> list:
        """Get books filtered by genre."""
        if not self.is_trained or self.df is None:
            return []

        genre_lower = genre.lower()
        mask = self.df['genres_str'].str.lower().str.contains(genre_lower, na=False)
        results = self.df[mask].nlargest(n, 'avg_rating')
        return [self._format_book(idx) for idx in results.index]

    def get_all_genres_list(self) -> list:
        """Get all unique genres."""
        if not self.is_trained or self.df is None:
            return []
        return get_all_genres(self.df)

    def get_metrics(self) -> dict:
        """Get model and dataset metrics."""
        if not self.is_trained:
            return {"error": "Model not trained"}

        stats = get_dataset_stats(self.df) if self.df is not None else {}
        return {
            "model_trained": self.is_trained,
            "total_books": len(self.df) if self.df is not None else 0,
            "vocabulary_size": len(self.tfidf_vectorizer.vocabulary_) if self.tfidf_vectorizer else 0,
            "dataset_stats": stats,
        }

    def get_author_stats(self, top_n: int = 20) -> list:
        """Get top authors by number of books and average rating."""
        if not self.is_trained or self.df is None:
            return []

        author_stats = self.df.groupby('author').agg(
            book_count=('title', 'count'),
            avg_rating=('avg_rating', 'mean'),
            total_ratings=('num_ratings', 'sum')
        ).reset_index()

        top = author_stats.nlargest(top_n, 'book_count')
        return [
            {
                "author": row['author'],
                "book_count": int(row['book_count']),
                "avg_rating": round(float(row['avg_rating']), 2),
                "total_ratings": int(row['total_ratings'])
            }
            for _, row in top.iterrows()
        ]

    def get_all_books(self, page: int = 1, per_page: int = 20, sort_by: str = "avg_rating") -> dict:
        """Get paginated list of all books."""
        if not self.is_trained or self.df is None:
            return {"books": [], "total": 0, "page": page, "per_page": per_page, "total_pages": 0}

        sorted_df = self.df.sort_values(by=sort_by, ascending=False)
        total = len(sorted_df)
        total_pages = (total + per_page - 1) // per_page
        start = (page - 1) * per_page
        end = start + per_page

        books = [self._format_book(idx) for idx in sorted_df.iloc[start:end].index]

        return {
            "books": books,
            "total": total,
            "page": page,
            "per_page": per_page,
            "total_pages": total_pages
        }
