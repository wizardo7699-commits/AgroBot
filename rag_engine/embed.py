from sentence_transformers import SentenceTransformer
import os

# Load model once
# 'all-MiniLM-L6-v2' is a good balance of speed and accuracy for CPU/small deployments
MODEL_NAME = 'all-MiniLM-L6-v2'
model = None

def get_model():
    global model
    if model is None:
        print(f"Loading embedding model: {MODEL_NAME}...")
        model = SentenceTransformer(MODEL_NAME)
    return model

def generate_embedding(text: str):
    """
    Generate vector embedding for a given text.
    """
    model = get_model()
    # clean text
    cleaned_text = text.replace("\n", " ")
    embedding = model.encode(cleaned_text)
    return embedding.tolist()
