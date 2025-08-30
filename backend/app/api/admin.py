# # backend/app/api/admin.py

# import os
# import aiofiles
# from fastapi import APIRouter, UploadFile, File, BackgroundTasks, HTTPException
# from dotenv import load_dotenv
# import sqlite3

# from ..core.rag_pipeline import process_pdf_and_index
# from ..database.database import get_db_connection, get_processed_pdfs, get_pdf_status

# load_dotenv()

# router = APIRouter()

# PDF_DIRECTORY = os.getenv("PDF_DIRECTORY")

# @router.post("/upload_pdf")
# async def upload_pdf(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
#     """
#     Endpoint to upload a PDF file and start the indexing process.
#     """
#     if file.content_type != "application/pdf":
#         raise HTTPException(status_code=400, detail="Invalid file type. Only PDFs are allowed.")

#     file_path = os.path.join(PDF_DIRECTORY, file.filename)
#     # Save the file to disk
#     async with aiofiles.open(file_path, "wb") as f:
#         content = await file.read()
#         await f.write(content)

#     # Add to DB or update existing entry
#     conn = get_db_connection()
#     try:
#         cursor = conn.cursor()
        
#         # Check if the PDF already exists
#         cursor.execute(
#             "SELECT COUNT(*) FROM pdf_metadata WHERE filename = ?",
#             (file.filename,)
#         )
#         count = cursor.fetchone()[0]

#         if count > 0:
#             # If it exists, update its status and progress
#             cursor.execute(
#                 "UPDATE pdf_metadata SET status = ?, progress = ?, created_at = CURRENT_TIMESTAMP WHERE filename = ?",
#                 ("pending", 0.0, file.filename)
#             )
#         else:
#             # If it's a new PDF, insert a new row
#             cursor.execute(
#                 "INSERT INTO pdf_metadata (filename, status, progress) VALUES (?, ?, ?)",
#                 (file.filename, "pending", 0.0)
#             )
        
#         conn.commit()
#     except sqlite3.Error as e:
#         conn.rollback()
#         raise HTTPException(status_code=500, detail=f"Database error: {e}")
#     finally:
#         conn.close()

#     # Start the indexing task in the background
#     background_tasks.add_task(process_pdf_and_index, file_path, file.filename)

#     return {"message": f"PDF '{file.filename}' uploaded successfully and processing started."}

# @router.get("/processed_pdfs")
# def processed_pdfs():
#     """
#     Endpoint to list all processed PDFs.
#     """
#     pdfs = get_processed_pdfs()
#     return {"processed_pdfs": pdfs}

# @router.get("/processing_status/{filename}")
# def get_processing_status(filename: str):
#     """
#     Endpoint to get the current processing status and progress of a PDF.
#     """
#     status_data = get_pdf_status(filename)
#     if not status_data:
#         raise HTTPException(status_code=404, detail="File not found or not in processing queue.")
#     return status_data


import os
import aiofiles
from fastapi import APIRouter, UploadFile, File, BackgroundTasks, HTTPException
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
import sqlite3
from datetime import datetime
import logging

from ..core.rag_pipeline import process_pdf_and_index
from ..database.database import get_db_connection, get_processed_pdfs, get_pdf_status

load_dotenv()

router = APIRouter()
logger = logging.getLogger(__name__)

PDF_DIRECTORY = os.getenv("PDF_DIRECTORY")

# Ensure PDF directory exists
os.makedirs(PDF_DIRECTORY, exist_ok=True)

@router.post("/upload_pdf")
async def upload_pdf(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    """
    Endpoint to upload a PDF file and start the indexing process.
    """
    try:
        # Validate file type
        if file.content_type != "application/pdf":
            raise HTTPException(
                status_code=400,
                detail="Invalid file type. Only PDFs are allowed."
            )

        # Sanitize filename
        filename = os.path.basename(file.filename)
        file_path = os.path.join(PDF_DIRECTORY, filename)

        # Save the file to disk
        async with aiofiles.open(file_path, "wb") as f:
            content = await file.read()
            await f.write(content)

        # Database operations
        conn = get_db_connection()
        cursor = conn.cursor()
        
        try:
            # Check if PDF exists and get current status
            cursor.execute(
                "SELECT status FROM pdf_metadata WHERE filename = ?",
                (filename,)
            )
            existing = cursor.fetchone()

            if existing:
                current_status = existing[0]
                # Don't restart if already processing or processed
                if current_status in ["processing", "processed"]:
                    return JSONResponse(
                        status_code=200,
                        content={"message": f"PDF '{filename}' is already {current_status}"}
                    )
                
                # Update existing record
                cursor.execute(
                    """UPDATE pdf_metadata 
                    SET status = ?, progress = ?, updated_at = ?
                    WHERE filename = ?""",
                    ("pending", 0.0, datetime.now(), filename)
                )
            else:
                # Insert new record
                cursor.execute(
                    """INSERT INTO pdf_metadata 
                    (filename, status, progress, created_at, updated_at)
                    VALUES (?, ?, ?, ?, ?)""",
                    (filename, "pending", 0.0, datetime.now(), datetime.now())
                )
            
            conn.commit()
            
            # Start background task with error handling
            background_tasks.add_task(
                process_pdf_task_wrapper,
                file_path,
                filename
            )
            
            return JSONResponse(
                status_code=200,
                content={"message": f"PDF '{filename}' uploaded successfully and processing started."}
            )

        except sqlite3.Error as e:
            conn.rollback()
            logger.error(f"Database error: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail="Failed to update database. Please try again."
            )
        finally:
            conn.close()

    except Exception as e:
        logger.error(f"Upload error: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to process PDF: {str(e)}"
        )

async def process_pdf_task_wrapper(file_path: str, filename: str):
    """
    Wrapper for the PDF processing task with proper error handling.
    """
    try:
        await process_pdf_and_index(file_path, filename)
    except Exception as e:
        logger.error(f"Background task failed for {filename}: {str(e)}")
        # Update status to failed
        conn = get_db_connection()
        try:
            cursor = conn.cursor()
            cursor.execute(
                """UPDATE pdf_metadata 
                SET status = ?, updated_at = ?
                WHERE filename = ?""",
                ("failed", datetime.now(), filename)
            )
            conn.commit()
        except sqlite3.Error as db_error:
            logger.error(f"Failed to update failed status: {str(db_error)}")
        finally:
            conn.close()

@router.get("/processed_pdfs")
async def list_processed_pdfs():
    """
    Endpoint to list all processed PDFs with their statuses.
    """
    try:
        pdfs = get_processed_pdfs()
        return JSONResponse(
            status_code=200,
            content={"pdfs": pdfs}
        )
    except Exception as e:
        logger.error(f"Failed to get PDF list: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve PDF list"
        )

@router.get("/processing_status/{filename}")
async def get_processing_status(filename: str):
    """
    Endpoint to get the current processing status of a PDF.
    """
    try:
        status_data = get_pdf_status(filename)
        if not status_data:
            raise HTTPException(
                status_code=404,
                detail="File not found or not in processing queue."
            )
        return JSONResponse(
            status_code=200,
            content=status_data
        )
    except Exception as e:
        logger.error(f"Failed to get status for {filename}: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve processing status"
        )