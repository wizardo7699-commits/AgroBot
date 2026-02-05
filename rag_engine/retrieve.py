from pymongo import MongoClient
import os
from dotenv import load_dotenv
from embed import generate_embedding

# Try loading from backend/.env first, then root .env
dotenv_path = '../backend/.env'
if not os.path.exists(dotenv_path):
    dotenv_path = '../.env'
load_dotenv(dotenv_path=dotenv_path)

MONGO_URI = os.getenv("MONGO_URI")
DB_NAME = os.getenv("DB_NAME", "agro_db")
COLLECTION_NAME = "documents"

client = MongoClient(MONGO_URI)
db = client[DB_NAME]
collection = db[COLLECTION_NAME]

# Debug: Check doc count
doc_count = collection.count_documents({})
print(f"Connected to MongoDB. Found {doc_count} documents in {COLLECTION_NAME}.")

def search_similar_docs(query, config=None, limit=3):
    """
    Search for similar documents using vector search.
    Note: Requires a Vector Search Index on MongoDB Atlas.
    """
    query_embedding = generate_embedding(query)
    
    # Simple vector search pipeline
    pipeline = [
        {
            "$vectorSearch": {
                "index": "vector_index", # Ensure this index exists in Atlas
                "path": "embedding",
                "queryVector": query_embedding,
                "numCandidates": 100,
                "limit": limit
            }
        },
        {
            "$project": {
                "_id": 0,
                "text": 1,
                "metadata": 1,
                "score": { "$meta": "vectorSearchScore" }
            }
        }
    ]
    
    try:
        results = list(collection.aggregate(pipeline))
        if results:
            print(f"Vector search found {len(results)} results.")
            return results
    except Exception as e:
        print(f"Vector search failed (likely missing index): {e}")

    # Fallback to keyword search
    print("Falling back to keyword search...")
    # Simple regex search for key terms
    keywords = query.split()
    # Filter out small words
    keywords = [w for w in keywords if len(w) > 3]
    
    if not keywords:
        return []

    regex_pattern = "|".join(keywords)
    cursor = collection.find(
        {"text": {"$regex": regex_pattern, "$options": "i"}},
        {"_id": 0, "text": 1, "metadata": 1}
    ).limit(limit)
    
    results = list(cursor)
    print(f"Keyword search found {len(results)} results.")
    return results
