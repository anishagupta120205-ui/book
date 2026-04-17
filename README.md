# Review Based Multi-Genre Book Recommendation System

## Objective
Readers often struggle to choose books because there are thousands of books across multiple genres. The objective of this project is to build a hybrid multi-genre book recommendation system that uses both content-based similarity (analyzing descriptions, genres, authors, and title keywords using TF-IDF and Cosine Similarity) and hybrid filtering (ratings and popularity) to suggest highly relevant books to readers.

## Features
- **Intelligent Recommendations**: AI-powered matching using TF-IDF vectorization and cosine similarity.
- **Hybrid Scoring Engine**: Combines content similarity (60%), average rating (25%), and total reviewers (15%) for optimal recommendations.
- **Dynamic Search & Filtering**: Search through the library by title, author, or genre.
- **Dashboard & Analytics**: Recharts-powered analytics page showing reading distributions, top authors, and popular genres.
- **Admin Control Panel**: Easily upload your own dataset via UI to instantly retrain the ML model.
- **Modern UI Edge**: Built with React, Tailwind UI, framer-motion, and glassmorphism design traits, featuring automatic light/dark mode support.
- **Robust API Gateway**: An Express.js backend routing requests dynamically to the FastAPI ML worker. Includes Swagger OpenAPI docs.

## Tech Stack
### Frontend
- React.js with Vite
- Tailwind CSS
- React Router DOM
- Axios, Recharts, Framer Motion, React Icons

### Backend (API Gateway)
- Node.js & Express.js
- Multer (for file uploads proxy)
- Swagger / OpenAPI

### ML Service
- Python & FastAPI
- Pandas, Numpy, Scikit-learn, Scipy
- Joblib (model caching)

### DevOps
- Docker & Docker Compose
- Nginx (for Frontend proxy)

## Dataset
This system uses the [Best Books (10k) Multi-Genre Data](https://www.kaggle.com/datasets/ishikajohari/best-books-10k-multi-genre-data) from Kaggle.
*Note: Any CSV with at least standard matching columns (`title`, `author`, `genres`, `description`, `avg_rating`) can be uploaded.*

## Architecture
1. **Frontend (React)**: Handles UI, animations, state, and HTTP calls to the backend gateway.
2. **Backend Gateway (Express)**: Manages API documentation (Swagger), handles file upload streams, and proxies requests securely.
3. **ML Service (FastAPI)**: Ingests datasets, vectorizes text data via Scikit-Learn TF-IDF, caches numpy matrices, and serves dynamic similarity scores via REST. No database dependency—data is loaded efficiently into memory/sparse matrices.

## Setup Steps

### Option A: Using Docker (Recommended for presentation)
1. Provide the dataset: Download `goodreads_books.csv` from the Kaggle link and place it in the `ml-service/dataset` folder.
2. Build and run via Docker Compose:
   ```bash
   docker-compose up --build
   ```
3. Access the application:
   - Frontend Web App: `http://localhost`
   - Backend API Docs (Swagger): `http://localhost:5000/api-docs`
   - ML Service Raw API: `http://localhost:8000/docs`

### Option B: Running Locally (Development)
1. **ML Service**:
   ```bash
   cd ml-service
   pip install -r requirements.txt
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```

2. **Backend**:
   ```bash
   cd server
   npm install
   npm run dev
   ```

3. **Frontend**:
   ```bash
   cd client
   npm install
   npm run dev
   ```

## API Endpoints (Gateway)
- `GET /api/books` - List all books paginated
- `GET /api/books/:id` - Get detail of a single book
- `POST /api/books/recommend` - Submit a book title to get recommendations
- `GET /api/books/search/query` - Search via `q` string parameter
- `GET /api/admin/stats` - Fetch overall ML corpus statistics
- `POST /api/admin/upload-dataset` - Upload dataset via multipart-form

## Screenshots Placeholder
*(Include screenshots of the Dashboard, Recommendation Page, and Analytics pages here for the final report)*

## Future Improvements
- Improvise Collaborative Filtering extensively using `surprise` library User-Item ratings matrix.
- Support User Accounts, persistent favorites, and reading history via PostgreSQL.
- Add advanced NLP such as BERT embeddings for description similarity instead of basic TF-IDF.
