from dotenv import load_dotenv
import os
import google.generativeai as genai

# Load environment variables
dotenv_path = '../backend/.env'
if not os.path.exists(dotenv_path):
    dotenv_path = '../.env'
load_dotenv(dotenv_path=dotenv_path)

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")

if GOOGLE_API_KEY:
    genai.configure(api_key=GOOGLE_API_KEY)

def generate_answer(query, docs):
    """
    Generate an answer using Gemini based on the query and retrieved documents.
    """
    if not docs:
        return "I could not find any relevant information to answer your question."
    
    # Construct context from docs
    context_text = "\n\n".join([f"Source: {doc.get('metadata', {}).get('source', 'Unknown')}\nContent: {doc.get('text', '')}" for doc in docs])
    
    prompt = f"""You are an intelligent Agro Chatbot assistant. Answer the user's question based ONLY on the following context.
If the answer is not in the context, say "I don't have enough information to answer that."

Context:
{context_text}

Question: {query}

Answer:"""

    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        print(f"Error generating answer: {e}")
        # Improved formatting for the fallback
        formatted_context = ""
        for i, doc in enumerate(docs, 1):
            source = doc.get('metadata', {}).get('source', 'Unknown')
            text = doc.get('text', '').strip()
            formatted_context += f"**Source {i}:** {source}\n\n{text}\n\n---\n\n"
            
        return f"I encountered an error while generating a new answer ({str(e)}). However, here is the information I found:\n\n{formatted_context}"
