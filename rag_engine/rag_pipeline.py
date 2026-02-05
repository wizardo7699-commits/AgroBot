from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from retrieve import search_similar_docs
from generate import generate_answer
import uvicorn

app = FastAPI(title="Agro RAG Service")

class QueryRequest(BaseModel):
    text: str

class QueryResponse(BaseModel):
    answer: str
    sources: list

@app.get("/")
def home():
    return {"status": "RAG Service is running"}

@app.post("/ask", response_model=QueryResponse)
def ask_question(request: QueryRequest):
    query = request.text
    print(f"Received query: {query}")
    
    # 1. Retrieve relevant docs
    docs = search_similar_docs(query)
    
    # 2. Generate answer
    if not docs:
        answer = "I could not find any relevant information in my database to answer your question."
    else:
        answer = generate_answer(query, docs)
    
    # Extract sources for citation
    sources = [doc['metadata']['source'] for doc in docs if 'metadata' in doc]
    # Deduplicate sources
    sources = list(set(sources))
    
    return QueryResponse(answer=answer, sources=sources)

if __name__ == "__main__":
    uvicorn.run("rag_pipeline:app", host="0.0.0.0", port=8000, reload=True)
