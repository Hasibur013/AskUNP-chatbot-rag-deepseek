import os
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Import routers and database initialization
from .api import chat, admin
from .database.database import init_db
from .core.llm_inference import load_ollama_model_if_needed
from .core.vector_store import load_faiss_index

# Define project directories
DATA_DIR = os.getenv("PDF_DIRECTORY")
if not os.path.exists(DATA_DIR):
    os.makedirs(DATA_DIR)

app = FastAPI(
    title="AskUNP Local PDF Chatbot",
    description="A chatbot that answers questions based on local PDFs using a CPU-optimized RAG pipeline."
)

# Configure CORS middleware
origins = [
    "http://localhost:5173", # The default port for Vite
    "http://127.0.0.1:5173",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    """
    Handles startup tasks like database initialization and
    checking for the LLM model.
    """
    print("Application startup...")
    init_db()
    load_faiss_index() # Load FAISS index into memory
    await load_ollama_model_if_needed()
    print("Startup complete. Database and LLM ready.")

# Include API routers
app.include_router(chat.router, prefix="/api/chat", tags=["chat"])
app.include_router(admin.router, prefix="/api/admin", tags=["admin"])

@app.get("/")
def read_root():
    return {"message": "Welcome to the AskUNP Backend API!"}

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
