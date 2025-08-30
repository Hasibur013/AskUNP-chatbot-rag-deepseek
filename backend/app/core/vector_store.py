import os
import numpy as np
from sentence_transformers import SentenceTransformer
from typing import List, Dict, Any, Optional
import faiss

# Global variables for the FAISS index and chunk metadata
faiss_index: Optional[faiss.Index] = None
chunk_metadata: List[Dict[str, Any]] = []

# Load the embedding model (CPU-only by default)
embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
EMBEDDING_DIM = embedding_model.get_sentence_embedding_dimension()

def get_faiss_index_path() -> str:
    """Gets the FAISS index path from env or uses a default."""
    index_path = os.getenv("FAISS_INDEX_PATH")
    if not index_path:
        index_path = os.path.join(os.getcwd(), 'data', 'faiss.index')
        os.makedirs(os.path.dirname(index_path), exist_ok=True)
    return index_path

def load_faiss_index():
    """
    Loads the FAISS index from disk. Creates a new one if it doesn't exist.
    """
    global faiss_index, chunk_metadata
    index_path = get_faiss_index_path()
    
    if os.path.exists(index_path):
        print("Loading existing FAISS index...")
        faiss_index = faiss.read_index(index_path)
        from ..database.database import get_all_chunks
        chunk_metadata = get_all_chunks()
        print(f"FAISS index loaded with {faiss_index.ntotal} vectors.")
    else:
        print("Creating a new FAISS index.")
        faiss_index = faiss.IndexFlatL2(EMBEDDING_DIM)
        chunk_metadata = []

def save_faiss_index():
    """Saves the FAISS index to disk."""
    global faiss_index
    index_path = get_faiss_index_path()
    if faiss_index is not None:
        faiss.write_index(faiss_index, index_path)
        print("FAISS index saved to disk.")

def add_chunks(chunks_with_metadata: List[Dict[str, Any]], db_ids: List[int]):
    """
    Generates embeddings for chunks and adds them to the FAISS index.
    The db_ids are used to map back to the database.
    """
    global faiss_index, chunk_metadata
    if not chunks_with_metadata:
        return

    texts = [chunk["text"] for chunk in chunks_with_metadata]
    embeddings = embedding_model.encode(texts)
    
    if faiss_index is None:
        load_faiss_index()

    faiss_index.add(np.array(embeddings).astype('float32'))
    
    for i, chunk in enumerate(chunks_with_metadata):
        chunk_metadata.append({
            "db_id": db_ids[i],
            "text_chunk": chunk["text"],
            "source_file": chunk["metadata"]["source_file"],
            "page": chunk["metadata"]["page"]
        })
    
    save_faiss_index()
    print(f"Successfully added {len(chunks_with_metadata)} chunks to the FAISS index.")

def search_similar_chunks(query_embedding: np.ndarray, k: int = 5) -> List[Dict[str, Any]]:
    """
    Performs a similarity search using the FAISS index.
    """
    global faiss_index, chunk_metadata
    if faiss_index is None or faiss_index.ntotal == 0:
        return []

    D, I = faiss_index.search(np.array([query_embedding]).astype('float32'), k)
    
    similar_chunks = []
    for index in I[0]:
        if index < len(chunk_metadata):
            similar_chunks.append(chunk_metadata[index])
            
    return similar_chunks

def get_embedding_model():
    """Returns the global embedding model instance."""
    return embedding_model
