import os
import json
import itertools
from google import genai
from datetime import datetime

# Multi-API keys cycle config
keys = [os.getenv(f"GEMINI_KEY_{i}") for i in range(1, 4) if os.getenv(f"GEMINI_KEY_{i}")]
key_cycle = itertools.cycle(keys) if keys else None

def get_next_key():
    if not key_cycle: return None
    return next(key_cycle)

async def fetch_trending_topics():
    api_key = get_next_key()
    fallback_data = {
        "trending_topics": ["Global Markets", "AI Tech", "Space", "Security"],
        "placeholders": ["Search 'AI'...", "Search 'Space'...", "Search 'Markets'...", "Search 'Security'..."]
    }
    if not api_key: return fallback_data

    # Initialize the NEW GenAI SDK Client
    client = genai.Client(api_key=api_key)

    current_date = datetime.now().strftime("%B %d, %Y")
    prompt = f"Today is {current_date}. Return ONLY a raw JSON object with 2 keys: 'trending_topics' (list of 5 short trending news keywords) and 'placeholders' (list of 4 search queries starting with 'Search for...'). Example: {{\"trending_topics\": [\"AI\"], \"placeholders\": [\"Search 'AI'...\"]}}. No markdown."
    
    # 🔥 CASCADING FALLBACK MODELS FOR TRENDING ENGINE TO BYPASS 429 🔥
    fallback_models = [
        "gemini-2.0-flash",
        "gemini-flash-lite-latest",
        "gemini-2.5-flash-lite",
        "gemini-flash-latest",
        "gemini-2.5-flash",
        "gemini-3.1-flash-lite",
        "gemini-3.5-flash",
        "gemini-2.5-pro"
    ]

    text = None
    for model_id in fallback_models:
        try:
            print(f"Trending: Attempting generation with {model_id}...")
            response = client.models.generate_content(
                model=model_id,
                contents=prompt
            )
            if response and response.text:
                text = response.text.strip()
                print(f"✅ Trending Success with model: {model_id}")
                break
        except Exception as e:
            print(f"❌ Trending Failed with model {model_id}. Error: {e}")
            continue

    if not text:
        return fallback_data
    
    try:
        bt = chr(96) * 3
        if f"{bt}json" in text: 
            text = text.split(f"{bt}json")[1].split(bt)[0].strip()
        elif bt in text: 
            text = text.split(bt)[1].split(bt)[0].strip()
        
        start_idx = text.find('{')
        end_idx = text.rfind('}')
        if start_idx != -1 and end_idx != -1:
            text = text[start_idx:end_idx+1]
            
        return json.loads(text)
    except Exception as e:
        print(f"Gemini Trending Parsing Error: {e}")
        return fallback_data