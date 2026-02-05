import os
import glob
from pypdf import PdfReader
from dotenv import load_dotenv
from pymongo import MongoClient
from embed import generate_embedding

# Try loading from backend/.env first, then root .env
dotenv_path = '../backend/.env'
if not os.path.exists(dotenv_path):
    dotenv_path = '../.env'
load_dotenv(dotenv_path=dotenv_path)

MONGO_URI = os.getenv("MONGO_URI")
DB_NAME = os.getenv("DB_NAME", "agro_db")
COLLECTION_NAME = "documents"

def get_mongo_collection():
    client = MongoClient(MONGO_URI)
    db = client[DB_NAME]
    return db[COLLECTION_NAME]

def read_pdf(file_path):
    print(f"Reading PDF: {file_path}")
    reader = PdfReader(file_path)
    text = ""
    for page in reader.pages:
        text += page.extract_text() + "\n"
    return text

def chunk_text(text, chunk_size=500, overlap=50):
    """
    Simple sliding window chunking.
    """
    words = text.split()
    chunks = []
    for i in range(0, len(words), chunk_size - overlap):
        chunk = " ".join(words[i:i + chunk_size])
        chunks.append(chunk)
    return chunks

def ingest_data(data_dir="../data/agriculture_docs"):
    collection = get_mongo_collection()
    
    # Process text files
    txt_files = glob.glob(os.path.join(data_dir, "*.txt"))
    pdf_files = glob.glob(os.path.join(data_dir, "*.pdf"))
    
    all_files = txt_files + pdf_files
    print(f"Found {len(all_files)} files to ingest.")

    for file_path in all_files:
        filename = os.path.basename(file_path)
        print(f"Processing {filename}...")
        
        content = ""
        if file_path.endswith(".pdf"):
            content = read_pdf(file_path)
        else:
            with open(file_path, "r", encoding="utf-8") as f:
                content = f.read()
        
        chunks = chunk_text(content)
        
        vectors = []
        for i, chunk in enumerate(chunks):
            embedding = generate_embedding(chunk)
            doc = {
                "text": chunk,
                "embedding": embedding,
                "metadata": {
                    "source": filename,
                    "chunk_id": i
                }
            }
            vectors.append(doc)
        
        if vectors:
            collection.insert_many(vectors)
            print(f"Inserted {len(vectors)} chunks for {filename}.")
        else:
            print(f"No content found in {filename}.")

if __name__ == "__main__":
    # Create sample data if empty
    sample_file = "../data/agriculture_docs/sample_crop.txt"
    if not os.path.exists(sample_file):
        print("Creating sample data file...")
        with open(sample_file, "w") as f:
            f.write("Tomato Cultivation: Tomatoes need well-drained loamy soil rich in organic matter. " 
                    "Sowing time (North India): June-July for Autumn crop, Nov-Dec for Spring crop. "
                    "Fertilizer: Apply FYM @ 20-25 tonnes/ha during land preparation. "
                    "Pest Control: For fruit borer, spray Spinosad 45 SC @ 0.3ml/liter.")
    
    ingest_data()
