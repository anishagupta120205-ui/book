"""
Data Processing Pipeline for Book Recommendation System.
Handles loading, cleaning, and preprocessing of the book dataset.
"""
import os
import re
import pandas as pd
import numpy as np
from .config import DEFAULT_DATASET, DATASET_DIR

# Column mapping for auto-detection
COLUMN_MAPPINGS = {
    "title": ["book", "title", "book_title", "name", "book_name"],
    "author": ["author", "authors", "writer", "book_author"],
    "description": ["description", "desc", "summary", "synopsis", "book_description", "overview"],
    "genres": ["genres", "genre", "category", "categories", "tags"],
    "avg_rating": ["average rating", "avg_rating", "rating", "average_rating", "avgrating", "score"],
    "num_ratings": ["number of ratings", "num_ratings", "rating_count", "ratings_count", "numratings", "num_reviews", "reviews"],
    "url": ["url", "link", "book_url", "goodreads_url"],
    "book_id": ["book_id", "id", "isbn", "isbn13"],
}


def detect_columns(df: pd.DataFrame) -> dict:
    """Auto-detect and map column names from the dataset."""
    mapping = {}
    df_cols_lower = {col.lower().strip(): col for col in df.columns}

    for standard_name, possible_names in COLUMN_MAPPINGS.items():
        for name in possible_names:
            if name in df_cols_lower:
                mapping[standard_name] = df_cols_lower[name]
                break

    return mapping


def clean_text(text: str) -> str:
    """Clean and normalize text."""
    if pd.isna(text) or not isinstance(text, str):
        return ""
    text = re.sub(r'<[^>]+>', '', text)  # Remove HTML tags
    text = re.sub(r'[^\w\s]', ' ', text)  # Remove special chars
    text = re.sub(r'\s+', ' ', text)  # Normalize whitespace
    return text.strip().lower()


def parse_genres(genres_str: str) -> list:
    """Parse genres string into a list."""
    if pd.isna(genres_str) or not isinstance(genres_str, str):
        return []
    # Handle different formats: "['Fiction', 'Fantasy']" or "Fiction, Fantasy" or "Fiction|Fantasy"
    genres_str = genres_str.strip()
    if genres_str.startswith('['):
        try:
            import ast
            genres = ast.literal_eval(genres_str)
            if isinstance(genres, list):
                return [str(g).strip() for g in genres]
        except (ValueError, SyntaxError):
            pass
    # Try comma separated
    if ',' in genres_str:
        return [g.strip().strip("'\"") for g in genres_str.split(',')]
    if '|' in genres_str:
        return [g.strip() for g in genres_str.split('|')]
    return [genres_str.strip()]


def load_and_process_data(filepath: str = None) -> pd.DataFrame:
    """
    Load dataset and process it for the recommendation engine.

    Returns a cleaned DataFrame with standardized column names.
    """
    if filepath is None:
        filepath = DEFAULT_DATASET

    if not os.path.exists(filepath):
        # Try to find any CSV in the dataset directory
        csv_files = [f for f in os.listdir(DATASET_DIR) if f.endswith('.csv')]
        if csv_files:
            filepath = os.path.join(DATASET_DIR, csv_files[0])
        else:
            raise FileNotFoundError(f"No dataset found. Please upload a CSV file to {DATASET_DIR}")

    # Load data
    df = pd.read_csv(filepath, encoding='utf-8', on_bad_lines='skip')

    # Auto-detect columns
    col_map = detect_columns(df)

    # Standardize column names
    processed = pd.DataFrame()
    processed['book_id'] = range(1, len(df) + 1)
    processed['title'] = df[col_map.get('title', df.columns[0])].fillna('Unknown Title')
    processed['author'] = df[col_map.get('author', df.columns[1])].fillna('Unknown Author') if 'author' in col_map else 'Unknown Author'
    processed['description'] = df[col_map.get('description', '')].fillna('') if 'description' in col_map else ''
    processed['genres_raw'] = df[col_map.get('genres', '')].fillna('') if 'genres' in col_map else ''
    processed['genres'] = processed['genres_raw'].apply(parse_genres)
    processed['genres_str'] = processed['genres'].apply(lambda x: ', '.join(x))

    # Handle ratings
    if 'avg_rating' in col_map:
        processed['avg_rating'] = pd.to_numeric(df[col_map['avg_rating']], errors='coerce').fillna(0.0)
    else:
        processed['avg_rating'] = 0.0

    if 'num_ratings' in col_map:
        rating_col = df[col_map['num_ratings']].astype(str).str.replace(',', '', regex=False)
        processed['num_ratings'] = pd.to_numeric(rating_col, errors='coerce').fillna(0).astype(int)
    else:
        processed['num_ratings'] = 0

    processed['url'] = df[col_map.get('url', '')].fillna('') if 'url' in col_map else ''

    # Remove duplicates
    processed = processed.drop_duplicates(subset=['title', 'author'], keep='first')

    # Clean text fields
    processed['title_clean'] = processed['title'].apply(clean_text)
    processed['author_clean'] = processed['author'].apply(clean_text)
    processed['description_clean'] = processed['description'].apply(clean_text)

    # Create combined text for TF-IDF
    processed['combined_text'] = (
        processed['title_clean'] + ' ' +
        processed['author_clean'] + ' ' +
        processed['genres_str'].apply(clean_text) + ' ' +
        processed['description_clean']
    )

    # Reset index
    processed = processed.reset_index(drop=True)

    return processed


def get_all_genres(df: pd.DataFrame) -> list:
    """Extract all unique genres from the dataset."""
    all_genres = set()
    for genres_list in df['genres']:
        if isinstance(genres_list, list):
            all_genres.update(genres_list)
    return sorted([g for g in all_genres if g])


def get_dataset_stats(df: pd.DataFrame) -> dict:
    """Get statistics about the dataset."""
    all_genres = get_all_genres(df)
    genre_counts = {}
    for genres_list in df['genres']:
        if isinstance(genres_list, list):
            for g in genres_list:
                if g:
                    genre_counts[g] = genre_counts.get(g, 0) + 1

    top_genres = sorted(genre_counts.items(), key=lambda x: x[1], reverse=True)[:20]

    return {
        "total_books": len(df),
        "total_authors": df['author'].nunique(),
        "total_genres": len(all_genres),
        "avg_rating_mean": round(float(df['avg_rating'].mean()), 2),
        "avg_rating_median": round(float(df['avg_rating'].median()), 2),
        "total_ratings": int(df['num_ratings'].sum()),
        "top_genres": [{"genre": g, "count": c} for g, c in top_genres],
        "rating_distribution": {
            "0-1": int(((df['avg_rating'] >= 0) & (df['avg_rating'] < 1)).sum()),
            "1-2": int(((df['avg_rating'] >= 1) & (df['avg_rating'] < 2)).sum()),
            "2-3": int(((df['avg_rating'] >= 2) & (df['avg_rating'] < 3)).sum()),
            "3-4": int(((df['avg_rating'] >= 3) & (df['avg_rating'] < 4)).sum()),
            "4-5": int(((df['avg_rating'] >= 4) & (df['avg_rating'] <= 5)).sum()),
        },
        "books_with_descriptions": int((df['description'] != '').sum()),
    }
