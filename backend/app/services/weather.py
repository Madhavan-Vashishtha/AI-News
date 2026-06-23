import json
from google import genai
from datetime import datetime
from .trending import get_next_key

async def fetch_weather_data(lat: float, lon: float, city_name: str):
    api_key = get_next_key()
    if not api_key:
        return None
        
    current_date = datetime.now().strftime("%A, %B %d, %Y")
    
    # Initialize the NEW GenAI SDK Client
    client = genai.Client(api_key=api_key)
    
    prompt = f"""You are a real-time weather API. Location: {city_name} (Lat: {lat}, Lon: {lon}). Today is {current_date}.
    Generate a highly realistic and detailed current weather report based on the season.
    
    CRITICAL INSTRUCTIONS:
    - For hourly forecast, generate 6 specific times for TODAY (e.g., 1 pm, 4 pm, 7 pm, 10 pm, 1 am, 4 am).
    - For the 4-day forecast, use "Tomorrow", and then the ACTUAL NAMES of the next 3 weekdays.
    - DO NOT use generic "Day 2", "Day 3".
    
    Return ONLY a raw JSON object EXACTLY like this:
    {{
        "location": "{city_name}",
        "temp": "38",
        "feels_like": "41",
        "max_temp": "39",
        "min_temp": "28",
        "condition": "Hazy Sunshine",
        "windSpeed": "14 km/h",
        "humidity": "38%",
        "hourly": [
            {{"time": "1 pm", "temp": "39", "condition": "Sunny", "precip": "0%"}},
            {{"time": "4 pm", "temp": "38", "condition": "Sunny", "precip": "0%"}},
            {{"time": "7 pm", "temp": "36", "condition": "Clear", "precip": "5%"}},
            {{"time": "10 pm", "temp": "33", "condition": "Clear", "precip": "10%"}},
            {{"time": "1 am", "temp": "31", "condition": "Clear", "precip": "10%"}},
            {{"time": "4 am", "temp": "30", "condition": "Clear", "precip": "5%"}}
        ],
        "forecast": [
            {{"day": "Tomorrow", "max": "39", "min": "29", "condition": "Sunny", "precip": "0%"}},
            {{"day": "Wednesday", "max": "38", "min": "31", "condition": "Partly Cloudy", "precip": "15%"}},
            {{"day": "Thursday", "max": "40", "min": "31", "condition": "Sunny", "precip": "0%"}},
            {{"day": "Friday", "max": "41", "min": "32", "condition": "Sunny", "precip": "0%"}}
        ]
    }}"""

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
            print(f"Weather: Attempting generation with {model_id}...")
            response = client.models.generate_content(
                model=model_id,
                contents=prompt
            )
            if response and response.text:
                text = response.text.strip()
                print(f"✅ Weather Success with model: {model_id}")
                break
        except Exception as e:
            print(f"❌ Weather Failed with model {model_id}. Error: {e}")
            continue

    fallback_weather = {
        "location": city_name,
        "temp": "--",
        "feels_like": "--",
        "max_temp": "--",
        "min_temp": "--",
        "condition": "Unavailable",
        "windSpeed": "--",
        "humidity": "--",
        "hourly": [],
        "forecast": []
    }

    if not text: return fallback_weather

    try:
        bt = chr(96) * 3
        if f"{bt}json" in text: text = text.split(f"{bt}json")[1].split(bt)[0].strip()
        elif bt in text: text = text.split(bt)[1].split(bt)[0].strip()
        
        start_idx = text.find('{')
        end_idx = text.rfind('}')
        if start_idx != -1 and end_idx != -1: text = text[start_idx:end_idx+1]
            
        return json.loads(text)
    except Exception as e:
        print(f"Gemini Weather Parsing Error: {e}")
        fallback_weather["condition"] = "Parsing Error"
        return fallback_weather