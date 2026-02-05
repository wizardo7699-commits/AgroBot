

## Tech Stack
- **Frontend**: React, Tailwind CSS
- **Backend**: Node.js, Express.js
- **RAG Engine**: Python, FastAPI, Sentence Transformers
- **Database**: MongoDB (Vector Search)
- **AI Model**: Gemini 1.5 Flash




### Prerequisites
- Node.js & npm
- Python 3.9+
- MongoDB Atlas Account (Vector Search enabled)
- Google Gemini API Key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd agro-chatbot
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   # Create .env file based on .env.example
   npm start
   ```

3. **RAG Engine Setup**
   ```bash
   cd rag_engine
   python -m venv venv
   source venv/bin/activate  # or venv\Scripts\activate on Windows
   pip install -r requirements.txt
   uvicorn rag_pipeline:app --reload
   ```

4. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```


