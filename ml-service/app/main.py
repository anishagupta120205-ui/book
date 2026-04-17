"""
FastAPI Application - Book Recommendation ML Service
Exposes REST APIs for the recommendation engine.
"""
import os
import shutil
import time
from typing import Optional, List
from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from .recommendation_engine import RecommendationEngine
from .config import DATASET_DIR, HOST, PORT

# Initialize FastAPI app
app = FastAPI(
    title="Book Recommendation ML Service",
    description="Review Based Multi-Genre Book Recommendation System - ML Engine",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize engine
engine = RecommendationEngine()


# ==================== Pydantic Models ====================

class RecommendRequest(BaseModel):
    book_name: str = Field(..., description="Name of the book to get recommendations for")
    top_n: int = Field(default=10, ge=1, le=50, description="Number of recommendations")
    genres_filter: Optional[List[str]] = Field(default=None, description="Filter by genres")


class TrainRequest(BaseModel):
    filepath: Optional[str] = Field(default=None, description="Path to dataset CSV")


class HealthResponse(BaseModel):
    status: str
    model_trained: bool
    total_books: int
    uptime: float


# ==================== Startup ====================

start_time = time.time()


@app.on_event("startup")
async def startup_event():
    """Try to load pre-trained model on startup."""
    loaded = engine.load_model()
    if loaded:
        print(f"✅ Model loaded successfully. {len(engine.df)} books available.")
    else:
        print("⚠️ No pre-trained model found. Training automatically...")
        try:
            result = engine.train()
            print(f"✅ Auto-training complete: {result}")
        except FileNotFoundError:
            print("❌ No dataset found. Please upload a dataset via /upload-dataset endpoint.")


# ==================== Endpoints ====================

@app.get("/health", response_model=HealthResponse, tags=["System"])
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "model_trained": engine.is_trained,
        "total_books": len(engine.df) if engine.df is not None else 0,
        "uptime": round(time.time() - start_time, 2),
    }


@app.post("/train-model", tags=["Model"])
async def train_model(request: TrainRequest = None):
    """Train or retrain the recommendation model."""
    try:
        filepath = request.filepath if request else None
        result = engine.train(filepath)
        return result
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Training failed: {str(e)}")


@app.post("/recommend", tags=["Recommendations"])
async def get_recommendations(request: RecommendRequest):
    """Get book recommendations based on a book title."""
    if not engine.is_trained:
        raise HTTPException(status_code=503, detail="Model not trained. Please train the model first.")

    result = engine.recommend(
        book_name=request.book_name,
        top_n=request.top_n,
        genres_filter=request.genres_filter
    )

    if "error" in result:
        raise HTTPException(status_code=404, detail=result)

    return result


@app.get("/top-rated", tags=["Books"])
async def get_top_rated(
    n: int = Query(default=20, ge=1, le=100),
    min_ratings: int = Query(default=100, ge=0)
):
    """Get top-rated books."""
    if not engine.is_trained:
        raise HTTPException(status_code=503, detail="Model not trained.")
    return {"books": engine.get_top_rated(n, min_ratings)}


@app.get("/popular-books", tags=["Books"])
async def get_popular_books(n: int = Query(default=20, ge=1, le=100)):
    """Get most popular books by number of ratings."""
    if not engine.is_trained:
        raise HTTPException(status_code=503, detail="Model not trained.")
    return {"books": engine.get_popular(n)}


@app.get("/books", tags=["Books"])
async def get_all_books(
    page: int = Query(default=1, ge=1),
    per_page: int = Query(default=20, ge=1, le=100),
    sort_by: str = Query(default="avg_rating")
):
    """Get paginated list of all books."""
    if not engine.is_trained:
        raise HTTPException(status_code=503, detail="Model not trained.")
    return engine.get_all_books(page, per_page, sort_by)


@app.get("/book/{book_id}", tags=["Books"])
async def get_book(book_id: int):
    """Get a single book by ID."""
    if not engine.is_trained:
        raise HTTPException(status_code=503, detail="Model not trained.")
    book = engine.get_book_by_id(book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return book


@app.get("/search", tags=["Search"])
async def search_books(
    q: str = Query(..., min_length=1),
    type: str = Query(default="all", regex="^(all|title|author|genre)$"),
    limit: int = Query(default=20, ge=1, le=100)
):
    """Search books by query."""
    if not engine.is_trained:
        raise HTTPException(status_code=503, detail="Model not trained.")
    results = engine.search(q, type, limit)
    return {"results": results, "total": len(results)}


@app.get("/genres", tags=["Books"])
async def get_genres():
    """Get all available genres."""
    if not engine.is_trained:
        raise HTTPException(status_code=503, detail="Model not trained.")
    return {"genres": engine.get_all_genres_list()}


@app.get("/books-by-genre/{genre}", tags=["Books"])
async def get_books_by_genre(genre: str, n: int = Query(default=20, ge=1, le=100)):
    """Get books by genre."""
    if not engine.is_trained:
        raise HTTPException(status_code=503, detail="Model not trained.")
    return {"books": engine.get_books_by_genre(genre, n)}


@app.get("/metrics", tags=["System"])
async def get_metrics():
    """Get model and dataset metrics."""
    return engine.get_metrics()


@app.get("/author-stats", tags=["Analytics"])
async def get_author_stats(top_n: int = Query(default=20, ge=1, le=100)):
    """Get top author statistics."""
    if not engine.is_trained:
        raise HTTPException(status_code=503, detail="Model not trained.")
    return {"authors": engine.get_author_stats(top_n)}


@app.post("/upload-dataset", tags=["Admin"])
async def upload_dataset(file: UploadFile = File(...)):
    """Upload a new dataset CSV file and retrain the model."""
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are allowed.")

    filepath = os.path.join(DATASET_DIR, "goodreads_books.csv")
    try:
        with open(filepath, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Retrain model with new dataset
        result = engine.train(filepath)
        return {"message": "Dataset uploaded and model retrained successfully", "training_result": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")


@app.get("/similar/{book_id}", tags=["Recommendations"])
async def get_similar_books(book_id: int, n: int = Query(default=10, ge=1, le=50)):
    """Get similar books by book ID."""
    if not engine.is_trained:
        raise HTTPException(status_code=503, detail="Model not trained.")

    book = engine.get_book_by_id(book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    result = engine.recommend(book_name=book['title'], top_n=n)
    return result
