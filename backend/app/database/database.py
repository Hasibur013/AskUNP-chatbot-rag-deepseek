import sqlite3
import os
from typing import List, Dict, Any, Optional, Union
from dotenv import load_dotenv
import json

load_dotenv()

DB_URL = os.getenv("DATABASE_URL")
if DB_URL and DB_URL.startswith("sqlite:///"):
    DB_PATH = DB_URL.split("sqlite:///")[1]
else:
    DB_PATH = "pdf_chatbot.db"

def get_db_connection() -> sqlite3.Connection:
    """Returns a connection to the SQLite database."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """
    Initializes the database by creating the necessary tables.
    """
    print("Initializing database...")
    if not os.path.exists(os.path.dirname(DB_PATH)):
        os.makedirs(os.path.dirname(DB_PATH))

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS pdf_metadata (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            filename TEXT NOT NULL UNIQUE,
            status TEXT NOT NULL,
            progress REAL DEFAULT 0.0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    """)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS document_chunks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            text_chunk TEXT NOT NULL,
            source_file TEXT,
            page TEXT,
            FOREIGN KEY (source_file) REFERENCES pdf_metadata(filename)
        );
    """)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS chat_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            user_message TEXT NOT NULL,
            chatbot_response TEXT NOT NULL,
            response_references TEXT,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    """)
    conn.commit()
    conn.close()
    print("Database initialization complete.")

def save_chat_history(user_id: str, user_message: str, chatbot_response: str, references: str) -> int:
    """
    Saves a new chat message and response to the chat history table.
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO chat_history (user_id, user_message, chatbot_response, response_references) VALUES (?, ?, ?, ?)",
        (user_id, user_message, chatbot_response, references)
    )
    conn.commit()
    chat_id = cursor.lastrowid
    conn.close()
    return chat_id

def get_chat_history(user_id: str) -> List[Dict[str, Any]]:
    """
    Retrieves the chat history for a given user ID.
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT user_message, chatbot_response, response_references FROM chat_history WHERE user_id = ? ORDER BY timestamp ASC",
        (user_id,)
    )
    history = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return history

def get_processed_pdfs() -> List[Dict[str, Any]]:
    """
    Retrieves a list of all processed PDFs.
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT filename, status, progress, created_at FROM pdf_metadata")
    pdfs = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return pdfs

def get_all_chunks() -> List[Dict[str, Any]]:
    """
    Retrieves all document chunks from the database.
    This is used to load metadata into FAISS.
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id, text_chunk, source_file, page FROM document_chunks")
    chunks = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return chunks

def save_document_chunk_metadata(chunks: List[Dict[str, Any]]) -> List[int]:
    """
    Saves new document chunks to the database and returns the row IDs.
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    chunk_ids = []
    
    cursor.execute("BEGIN TRANSACTION")
    for chunk in chunks:
        cursor.execute(
            """
            INSERT INTO document_chunks (text_chunk, source_file, page)
            VALUES (?, ?, ?)
            """,
            (
                chunk["text"],
                chunk["metadata"].get("source_file"),
                chunk["metadata"].get("page")
            )
        )
        chunk_ids.append(cursor.lastrowid)
    conn.commit()
    conn.close()
    return chunk_ids

def get_pdf_status(filename: str) -> Optional[Dict[str, Union[str, float]]]:
    """
    Retrieves the processing status and progress for a single PDF.
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT filename, status, progress, created_at FROM pdf_metadata WHERE filename = ?",
        (filename,)
    )
    result = cursor.fetchone()
    conn.close()
    return dict(result) if result else None

def update_pdf_progress(filename: str, status: str, progress: float):
    """
    Updates the processing status and progress for a given PDF.
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "UPDATE pdf_metadata SET status = ?, progress = ? WHERE filename = ?",
        (status, progress, filename)
    )
    conn.commit()
    conn.close()
