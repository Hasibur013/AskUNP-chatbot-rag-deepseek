import os
import fitz # PyMuPDF
from typing import List, Dict, Any
from langchain.text_splitter import RecursiveCharacterTextSplitter

def extract_text_and_metadata(pdf_path: str) -> List[Dict[str, Any]]:
    """
    Extracts text and metadata (like page number, filename) from a PDF.
    """
    try:
        doc = fitz.open(pdf_path)
        extracted_data = []
        file_name = os.path.basename(pdf_path)

        for page_num, page in enumerate(doc):
            text = page.get_text()
            if text.strip():
                extracted_data.append({
                    "text": text,
                    "metadata": {
                        "source_file": file_name,
                        "page": str(page_num + 1)
                    }
                })
        doc.close()
        return extracted_data
    except Exception as e:
        print(f"Error extracting text from {pdf_path}: {e}")
        return []

def chunk_text(text_with_metadata_list: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Splits text into smaller, overlapping chunks while retaining metadata.
    """
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=50,
        separators=["\n\n", "\n", " ", ""]
    )
    
    chunks = []
    for item in text_with_metadata_list:
        text = item["text"]
        metadata = item["metadata"]
        
        split_texts = text_splitter.split_text(text)
        
        for chunk in split_texts:
            chunks.append({"text": chunk, "metadata": metadata})

    return chunks
