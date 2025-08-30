# import os
# from dotenv import load_dotenv
# import ollama
# from typing import Dict, Any
# import asyncio

# load_dotenv()

# OLLAMA_MODEL_NAME = os.getenv("OLLAMA_MODEL_NAME")
# OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL")

# ollama_client = ollama.Client(host=OLLAMA_BASE_URL)

# async def load_ollama_model_if_needed():
#     """
#     Checks if the specified Ollama model is available and downloads it if not.
#     """
#     print(f"Checking for Ollama model: {OLLAMA_MODEL_NAME}")
#     try:
#         response = ollama_client.list()
#         if not response or "models" not in response:
#             print(f"Ollama server did not return a valid model list: {response}")
#             print("Please ensure Ollama is running and accessible at the configured URL.")
#             return
#         models = response["models"]
#         model_names = [model.get("name") for model in models if "name" in model]
#         if OLLAMA_MODEL_NAME not in model_names:
#             print(f"Model '{OLLAMA_MODEL_NAME}' not found. Downloading...")
#             ollama_client.pull(OLLAMA_MODEL_NAME)
#             print(f"Model '{OLLAMA_MODEL_NAME}' downloaded successfully.")
#         else:
#             print(f"Model '{OLLAMA_MODEL_NAME}' is already available.")
#     except Exception as e:
#         print(f"Could not connect to Ollama server at {OLLAMA_BASE_URL}: {e}")
#         print("Please ensure Ollama is running and the model is available.")

# import asyncio

# async def generate_response(prompt: str) -> str:
#     try:
#         response = await asyncio.to_thread(
#             ollama_client.chat,
#             model=OLLAMA_MODEL_NAME,
#             messages=[{'role': 'user', 'content': prompt}]
#         )
#         print("Ollama response:", response)  # Debug: See the actual response structure
#         # Try to extract the content safely
#         if isinstance(response, dict):
#             # Newer ollama-py returns a dict with 'message'
#             return response.get('message', {}).get('content', "No content in response.")
#         elif hasattr(response, 'message') and hasattr(response.message, 'content'):
#             # Some versions may return an object
#             return response.message.content
#         else:
#             return str(response)
#     except Exception as e:
#         print(f"Error generating response with Ollama: {e}")
#         return "Sorry, I am unable to generate a response at this time."

import os
import time
from dotenv import load_dotenv
import ollama
from typing import Dict, Any, Union, Optional
import asyncio # Import asyncio for asyncio.to_thread

load_dotenv()

OLLAMA_MODEL_NAME = os.getenv("OLLAMA_MODEL_NAME")
OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL")

_ollama_client: Optional[ollama.Client] = None # Use Optional for type hinting

def get_ollama_client() -> ollama.Client:
    """
    Returns the singleton Ollama client instance.
    This client is expected to be initialized during application startup.
    """
    global _ollama_client
    if _ollama_client is None:
        _ollama_client = ollama.Client(host=OLLAMA_BASE_URL)
    return _ollama_client

async def load_ollama_model_if_needed():
    """
    Checks if the specified Ollama model is available and downloads it if not.
    Retries the connection with a delay.
    """
    client = get_ollama_client() # Get the singleton client
    print(f"Checking for Ollama model: {OLLAMA_MODEL_NAME}")
    
    for i in range(5): # Retry up to 5 times
        try:
            # --- FIX: Use asyncio.to_thread for synchronous client.list() call ---
            models_response = await asyncio.to_thread(client.list)
            
            # Ensure models_response has a 'models' attribute and it's a list
            if not hasattr(models_response, 'models') or not isinstance(models_response.models, list):
                raise ValueError(f"Ollama client.list() returned unexpected format: {models_response}")
            
            models = models_response.models # This is the list of Model objects
            
            # Access model name using .name attribute from each Model object
            model_names = [model.name for model in models if hasattr(model, 'name')]
            
            if OLLAMA_MODEL_NAME not in model_names:
                print(f"Model '{OLLAMA_MODEL_NAME}' not found. Downloading...")
                # --- FIX: Use asyncio.to_thread for synchronous client.pull() call ---
                await asyncio.to_thread(client.pull, OLLAMA_MODEL_NAME) 
                print(f"Model '{OLLAMA_MODEL_NAME}' downloaded successfully.")
            else:
                print(f"Model '{OLLAMA_MODEL_NAME}' is already available.")
            return # Success, exit loop
        except Exception as e:
            print(f"Attempt {i+1}: Could not connect to Ollama server at {OLLAMA_BASE_URL} or list models: {e}")
            if i < 4:
                print("Retrying in 5 seconds...")
                time.sleep(5) # Wait before retrying
            else:
                print("Failed to connect to Ollama after multiple retries. Please ensure it is running and accessible.")
                raise e # Re-raise the exception after the last failed attempt


async def generate_response(prompt: str) -> Dict[str, Any]:
    """
    Sends a prompt to Ollama and returns a properly formatted response dictionary.
    """
    client = get_ollama_client()
    try:
        response = await asyncio.to_thread(
            client.chat,
            model=OLLAMA_MODEL_NAME,
            messages=[{'role': 'user', 'content': prompt}]
        )
        
        # Convert all response types to a consistent dictionary format
        if isinstance(response, dict):
            return response
        elif hasattr(response, 'dict'):  # For Pydantic models
            return response.dict()
        elif hasattr(response, 'message') and hasattr(response.message, 'content'):
            return {'message': {'content': response.message.content}}
        else:
            return {'message': {'content': str(response)}}
            
    except Exception as e:
        print(f"Error generating response: {str(e)}")
        return {'error': 'LLM_API_ERROR'}