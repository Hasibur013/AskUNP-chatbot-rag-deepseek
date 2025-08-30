# # FILE: backend/app/core/rag_pipeline.py

# import asyncio
# import os
# import json
# import re # Import the regular expression module
# from typing import List, Dict, Any
# from dotenv import load_dotenv

# from .pdf_processor import extract_text_and_metadata, chunk_text
# from .vector_store import add_chunks, search_similar_chunks, get_embedding_model
# from .llm_inference import generate_response
# from ..database.database import save_document_chunk_metadata, update_pdf_progress

# load_dotenv()

# embedding_model = get_embedding_model()

# async def process_pdf_and_index(pdf_path: str, file_name: str):
#     """
#     Orchestrates the entire PDF processing and indexing pipeline.
#     """
#     print(f"Starting to process PDF: {file_name}")
#     try:
#         update_pdf_progress(file_name, "Extracting text...", 0.1)
#         extracted_data = extract_text_and_metadata(pdf_path)
#         if not extracted_data:
#             print(f"No text extracted from {file_name}.")
#             update_pdf_progress(file_name, "Failed: No text extracted.", 0.0)
#             return
        
#         update_pdf_progress(file_name, "Chunking text...", 0.3)
#         chunks = chunk_text(extracted_data)
#         if not chunks:
#             print(f"No chunks created from {file_name}.")
#             update_pdf_progress(file_name, "Failed: No chunks created.", 0.0)
#             return

#         update_pdf_progress(file_name, "Storing chunk metadata...", 0.5)
#         db_ids = save_document_chunk_metadata(chunks)

#         update_pdf_progress(file_name, "Generating embeddings...", 0.7)
#         add_chunks(chunks, db_ids)

#         update_pdf_progress(file_name, "processed", 1.0)
#         print(f"Finished processing and indexing PDF: {file_name}")
#     except Exception as e:
#         print(f"Failed to process PDF {file_name}: {e}")
#         update_pdf_progress(file_name, "failed", 0.0)

# async def answer_query(user_query: str) -> Dict[str, Any]:
#     """
#     Orchestrates the RAG retrieval and generation process to answer a query.
#     """
#     try:
#         query_embedding = embedding_model.encode(user_query)
#         retrieved_chunks = search_similar_chunks(query_embedding, k=5)
        
#         if not retrieved_chunks:
#             return {
#                 "answer": "Sorry, I couldn't find any relevant information in the documents.",
#                 "references": []
#             }
        
#         context = "\n".join([chunk["text_chunk"] for chunk in retrieved_chunks])
#         prompt_template = (
#             "You are a helpful assistant. Use the following pieces of context from PDF documents to answer the question. "
#             "If you don't know the answer, just say that you don't know, don't try to make up an answer. "
#             "Please provide a clear and concise answer. When referencing the source, be sure to include the filename and page number.\n\n"
#             "Context:\n"
#             "```\n"
#             f"{context}\n"
#             "```\n\n"
#             f"Question: {user_query}\n"
#             "Answer:"
#         )
        
#         llm_response = await generate_response(prompt_template)
        
#         # --- NEW: Parse the LLM response to remove the <think> section ---
#         # This regex looks for <think>...</think> and removes it.
#         clean_llm_response = re.sub(r'<think>.*?</think>', '', llm_response, flags=re.DOTALL).strip()
#         # Also remove any leading/trailing newlines or spaces that might be left
#         clean_llm_response = clean_llm_response.strip()
#         # If the cleaned response is empty, use a fallback message
#         if not clean_llm_response:
#             clean_llm_response = "Sorry, I am unable to generate a concise response at this time, but here are some relevant references."


#         references = []
#         unique_references = set()
#         for chunk in retrieved_chunks:
#             reference_tuple = (chunk["source_file"], chunk["page"])
#             if reference_tuple not in unique_references:
#                 unique_references.add(reference_tuple)
#                 references.append({
#                     "book_name": chunk["source_file"],
#                     "page": chunk["page"],
#                     "source_file": chunk["source_file"],
#                     "chapter": "N/A"
#                 })
        
#         return {
#             "answer": clean_llm_response, # Use the cleaned response
#             "references": references
#         }
#     except Exception as e:
#         print(f"Error in RAG pipeline: {e}")
#         return {
#             "answer": "An error occurred while processing your request.",
#             "references": []
#         }


# FILE: backend/app/core/rag_pipeline.py

import asyncio
import os
import json
import re
from typing import List, Dict, Any
from dotenv import load_dotenv
import ollama # --- NEW: Import ollama to access ollama.Message type ---

from .pdf_processor import extract_text_and_metadata, chunk_text
from .vector_store import add_chunks, search_similar_chunks, get_embedding_model
from .llm_inference import generate_response
from ..database.database import save_document_chunk_metadata, update_pdf_progress

load_dotenv()

embedding_model = get_embedding_model()

async def process_pdf_and_index(pdf_path: str, file_name: str):
    """
    Orchestrates the entire PDF processing and indexing pipeline.
    """
    print(f"Starting to process PDF: {file_name}")
    try:
        update_pdf_progress(file_name, "Extracting text...", 0.1)
        extracted_data = extract_text_and_metadata(pdf_path)
        if not extracted_data:
            print(f"No text extracted from {file_name}.")
            update_pdf_progress(file_name, "Failed: No text extracted.", 0.0)
            return
        
        update_pdf_progress(file_name, "Chunking text...", 0.3)
        chunks = chunk_text(extracted_data)
        if not chunks:
            print(f"No chunks created from {file_name}.")
            update_pdf_progress(file_name, "Failed: No chunks created.", 0.0)
            return

        update_pdf_progress(file_name, "Storing chunk metadata...", 0.5)
        db_ids = save_document_chunk_metadata(chunks)

        update_pdf_progress(file_name, "Generating embeddings...", 0.7)
        add_chunks(chunks, db_ids)

        update_pdf_progress(file_name, "processed", 1.0)
        print(f"Finished processing and indexing PDF: {file_name}")
    except Exception as e:
        print(f"Failed to process PDF {file_name}: {e}")
        update_pdf_progress(file_name, "failed", 0.0)



async def answer_query(user_query: str) -> Dict[str, Any]:
    """
    Processes a user query using RAG and returns a properly formatted response.
    """
    try:
        # Get relevant context chunks
        query_embedding = embedding_model.encode(user_query)
        retrieved_chunks = search_similar_chunks(query_embedding, k=5)
        
        if not retrieved_chunks:
            return {
                "answer": "Sorry, I couldn't find any relevant information in the documents.",
                "references": []
            }

        # Build the prompt with context
        context = "\n".join([chunk["text_chunk"] for chunk in retrieved_chunks])
        prompt_template = f"""Use this context to answer the question:
        {context}
        
        # Question: {user_query}
        # Provide a clear and concise answer based only on the context above.
        # """
        
        # Get LLM response
        llm_response = await generate_response(prompt_template)
        
        # Process the response
        if isinstance(llm_response, dict) and 'error' in llm_response:
            return {
                "answer": "Sorry, there was an issue connecting to the AI model.",
                "references": []
            }

        # Extract content from response
        content = ""
        if isinstance(llm_response, dict):
            if 'message' in llm_response and isinstance(llm_response['message'], dict):
                content = llm_response['message'].get('content', '')
            else:
                content = str(llm_response)
        else:
            content = str(llm_response)

        # Clean the response
        clean_response = re.sub(r'<think>.*?</think>', '', content, flags=re.DOTALL).strip()
        
        # Prepare references (ensuring unique)
        references = []
        seen_refs = set()
        for chunk in retrieved_chunks:
            ref_key = (chunk["source_file"], chunk["page"])
            if ref_key not in seen_refs:
                seen_refs.add(ref_key)
                references.append({
                    "source_file": chunk["source_file"],
                    "page": chunk["page"],
                    "book_name": os.path.basename(chunk["source_file"]),
                    "chapter": "N/A"
                })

        # Ensure the response is JSON serializable
        response = {
            "answer": clean_response,
            "references": references
        }
        
        # Validate the response structure
        if not isinstance(response["answer"], str) or not isinstance(response["references"], list):
            raise ValueError("Invalid response format generated")
            
        return response
        
    except Exception as e:
        print(f"Error processing query: {str(e)}")
        return {
            "answer": "An error occurred while processing your request.",
            "references": []
        }