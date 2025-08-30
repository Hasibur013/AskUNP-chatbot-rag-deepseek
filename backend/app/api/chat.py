# # backend/app/api/chat.py

# import os
# import json
# from fastapi import APIRouter, HTTPException
# from pydantic import BaseModel
# from typing import List, Dict, Any, Optional
# from dotenv import load_dotenv

# from ..core.rag_pipeline import answer_query
# from ..database.database import save_chat_history, get_chat_history

# load_dotenv()

# router = APIRouter()

# class QueryRequest(BaseModel):
#     user_id: str
#     message: str

# class Reference(BaseModel):
#     book_name: Optional[str] = None
#     chapter: Optional[str] = None
#     page: str
#     source_file: str

# class QueryResponse(BaseModel):
#     answer: str
#     references: List[Reference]
#     chat_id: str

# @router.post("/query", response_model=QueryResponse)
# async def query(request: QueryRequest):
#     """
#     Endpoint for a user to submit a query to the chatbot.
#     """
#     try:
#         # Get the chatbot's response from the RAG pipeline
#         response_data = await answer_query(request.message)

#         # Parse the response and save to history
#         answer = response_data.get("answer")
#         references = response_data.get("references")
#         chat_id = save_chat_history(
#             user_id=request.user_id,
#             user_message=request.message,
#             chatbot_response=answer,
#             references=json.dumps(references)
#         )
#         return QueryResponse(answer=answer, references=references, chat_id=chat_id)
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=str(e))

# @router.get("/history/{user_id}")
# def get_history(user_id: str):
#     """
#     Endpoint to retrieve the chat history for a specific user.
#     """
#     try:
#         history = get_chat_history(user_id)
#         formatted_history = []
#         for chat_entry in history:
#             formatted_history.append({
#                 "role": "user",
#                 "message": chat_entry["user_message"],
#             })
#             formatted_history.append({
#                 "role": "assistant",
#                 "message": chat_entry["chatbot_response"],
#                 "references": json.loads(chat_entry["response_references"]),
#             })
#         return formatted_history
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=str(e))


import os
import json
from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel, validator
from typing import List, Dict, Any, Optional
from dotenv import load_dotenv
import logging

from ..core.rag_pipeline import answer_query
from ..database.database import save_chat_history, get_chat_history

load_dotenv()

router = APIRouter()
logger = logging.getLogger(__name__)

class QueryRequest(BaseModel):
    user_id: str
    message: str

class Reference(BaseModel):
    book_name: Optional[str] = "N/A"
    chapter: Optional[str] = "N/A"
    page: str
    source_file: str

class QueryResponse(BaseModel):
    answer: str
    references: List[Reference]
    chat_id: str

    @validator('references', pre=True)
    def validate_references(cls, v):
        if not isinstance(v, list):
            raise ValueError("References must be a list")
        return v

@router.post("/query", response_model=QueryResponse)
async def query(request: QueryRequest):
    """
    Endpoint for a user to submit a query to the chatbot.
    """
    try:
        logger.info(f"Processing query for user {request.user_id}")

        # Get the chatbot's response from the RAG pipeline
        response_data = await answer_query(request.message)
        
        # Validate response structure
        if not isinstance(response_data, dict):
            raise ValueError("Invalid response format from RAG pipeline")
        
        answer = response_data.get("answer", "Sorry, I couldn't generate a response.")
        references = response_data.get("references", [])
        
        # Ensure references have required fields
        validated_references = []
        for ref in references:
            if not isinstance(ref, dict):
                continue
            validated_references.append({
                "book_name": ref.get("book_name", "N/A"),
                "chapter": ref.get("chapter", "N/A"),
                "page": str(ref.get("page", "0")),
                "source_file": ref.get("source_file", "unknown")
            })

        # Save to history
        chat_id = save_chat_history(
            user_id=request.user_id,
            user_message=request.message,
            chatbot_response=answer,
            references=json.dumps(validated_references)
        )

        return JSONResponse(
            status_code=200,
            content={
                "answer": answer,
                "references": validated_references,
                "chat_id": chat_id
            }
        )

    except Exception as e:
        logger.error(f"Error processing query: {str(e)}")
        return JSONResponse(
            status_code=500,
            content={
                "answer": "Oops! Something went wrong. Please try again later.",
                "references": [],
                "chat_id": ""
            }
        )

@router.get("/history/{user_id}")
async def get_history(user_id: str):
    """
    Endpoint to retrieve the chat history for a specific user.
    """
    try:
        history = get_chat_history(user_id)
        if not history:
            return JSONResponse(
                status_code=404,
                content={"detail": "No history found for this user"}
            )

        formatted_history = []
        for chat_entry in history:
            try:
                references = json.loads(chat_entry.get("response_references", "[]"))
                formatted_history.extend([
                    {
                        "role": "user",
                        "message": chat_entry.get("user_message", ""),
                        "timestamp": chat_entry.get("timestamp")
                    },
                    {
                        "role": "assistant",
                        "message": chat_entry.get("chatbot_response", ""),
                        "references": references,
                        "timestamp": chat_entry.get("timestamp")
                    }
                ])
            except json.JSONDecodeError:
                logger.warning(f"Failed to parse references for chat entry: {chat_entry}")
                continue

        return JSONResponse(
            status_code=200,
            content=formatted_history
        )

    except Exception as e:
        logger.error(f"Error fetching history: {str(e)}")
        return JSONResponse(
            status_code=500,
            content={"detail": "Failed to retrieve chat history"}
        )