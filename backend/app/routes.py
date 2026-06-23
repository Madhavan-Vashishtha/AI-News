import os
import json
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
import re
import smtplib
import random
from email.message import EmailMessage
from datetime import datetime
from google import genai
from fastapi import APIRouter, Query, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import List
from .services.weather import fetch_weather_data
from .services.trending import get_next_key

# 🔥 FIREBASE ADMIN INITIALIZATION 🔥
import firebase_admin
from firebase_admin import credentials, auth as admin_auth

def initialize_firebase():
    if firebase_admin._apps:
        return True

    cred_path = os.getenv("GOOGLE_APPLICATION_CREDENTIALS")
    
    possible_paths = [
        cred_path,
        "firebase-admin-key.json",
        "venv/firebase-admin-key.json",
        "../firebase-admin-key.json",
        "../venv/firebase-admin-key.json"
    ]
    
    valid_path = None
    for p in possible_paths:
        if p and os.path.exists(p):
            valid_path = p
            break
            
    if valid_path:
        try:
            cred = credentials.Certificate(valid_path)
            firebase_admin.initialize_app(cred)
            print(f"✅ Firebase Admin Initialized Successfully from {valid_path}!")
            return True
        except Exception as e:
            print(f"❌ Error initializing Firebase Admin: {e}")
            return False
    else:
        print("❌ Firebase Admin Key NOT FOUND in any directory!")
        return False

# Start Firebase when routing loads
initialize_firebase()

router = APIRouter()

# --- OTP CACHE ---
otp_store = {}

class EmailRequest(BaseModel):
    email: str

class VerifyRequest(BaseModel):
    email: str
    otp: str

# --- AUTH ROUTES ---

# 🔥 NEW: Check if user exists before sending OTP 🔥
@router.post("/check-email")
async def check_email(req: EmailRequest):
    email = req.email.strip().lower()
    
    if not firebase_admin._apps:
        if not initialize_firebase():
            return JSONResponse(status_code=500, content={"success": False, "message": "Server Error: Firebase Admin missing!"})
            
    try:
        user = admin_auth.get_user_by_email(email)
        return {"exists": True}
    except admin_auth.UserNotFoundError:
        return {"exists": False}
    except Exception as e:
        print("Check Email Error:", e)
        return JSONResponse(status_code=500, content={"error": "Failed to check user status"})


@router.post("/send-otp")
async def send_otp(req: EmailRequest):
    email = req.email.strip().lower()
    if not email: return JSONResponse(status_code=400, content={"success": False, "message": "Email required"})

    otp = str(random.randint(100000, 999999))
    otp_store[email] = otp 

    SENDER_EMAIL = os.getenv("SENDER_EMAIL")
    SENDER_PASSWORD = os.getenv("SENDER_PASSWORD")

    if not SENDER_EMAIL or not SENDER_PASSWORD:
        print(f"⚠️ DEV MODE OTP for {email}: {otp}")
        return {"success": True, "message": "OTP printed to console (Dev Mode)"}

    try:
        msg = EmailMessage()
        msg.set_content(f"Welcome to Nexus News!\n\nYour Verification Code is: {otp}\n\nDo not share this with anyone.")
        msg['Subject'] = "Nexus News - Secure Verification"
        msg['From'] = SENDER_EMAIL
        msg['To'] = email

        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()
        server.login(SENDER_EMAIL, SENDER_PASSWORD)
        server.send_message(msg)
        server.quit()
        return {"success": True, "message": "OTP sent successfully!"}
    except Exception as e:
        print("Email Error:", e)
        return JSONResponse(status_code=500, content={"success": False, "message": "Failed to send email."})


@router.post("/verify-otp")
async def verify_otp(req: VerifyRequest):
    email = req.email.strip().lower()
    user_otp = req.otp.strip()

    if email in otp_store and otp_store[email] == user_otp:
        del otp_store[email] 
        
        # 🔥 FIX: Ab backend login nahi karega, sirf permission dega signup ki 🔥
        return {"success": True, "message": "OTP Verified Successfully"}
    else:
        return JSONResponse(status_code=400, content={"success": False, "message": "Invalid OTP"})


# --- AI AND DATA ROUTES ---

def generate_with_fallback(prompt: str, api_key: str, prioritize_pro: bool = False) -> str:
    if prioritize_pro:
        fallback_models = ["gemini-2.5-pro", "gemini-2.0-flash", "gemini-flash-lite-latest", "gemini-2.5-flash"]
    else:
        fallback_models = ["gemini-2.0-flash", "gemini-flash-lite-latest", "gemini-2.5-flash-lite"]
    
    client = genai.Client(api_key=api_key)
    for model_id in fallback_models:
        try:
            print(f"Attempting generation with: {model_id}...")
            response = client.models.generate_content(model=model_id, contents=prompt)
            if response and response.text:
                return response.text
        except Exception as e:
            print(f"❌ Failed with model {model_id}. Error: {e}")
            continue
    return None

def fetch_real_news(query: str, limit: int = 100) -> list:
    try:
        safe_q = urllib.parse.quote(query)
        url = f"https://news.google.com/rss/search?q={safe_q}&hl=en-US&gl=US&ceid=US:en"
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        xml_data = urllib.request.urlopen(req).read()
        root = ET.fromstring(xml_data)
        articles = []
        for item in root.findall('.//item')[:limit]:
            title_full = item.find('title').text if item.find('title') is not None else 'News Update'
            title_parts = title_full.rsplit(' - ', 1)
            title_clean = title_parts[0]
            source_clean = item.find('source').text if item.find('source') is not None else (title_parts[1] if len(title_parts) > 1 else 'Global News')
            
            desc = item.find('description').text if item.find('description') is not None else ''
            desc_clean = re.sub('<[^<]+>', '', desc).strip()
            pub_date = item.find('pubDate').text if item.find('pubDate') is not None else 'Recent'
            
            articles.append({
                "title": title_clean,
                "url": item.find('link').text if item.find('link') is not None else '',
                "time": pub_date,
                "source": source_clean,
                "description": desc_clean
            })
        return articles
    except Exception as e:
        print("RSS Fetch Error:", e)
        return []

@router.get("/weather")
async def get_weather(lat: float = Query(...), lon: float = Query(...), city: str = Query(...)):
    data = await fetch_weather_data(lat=lat, lon=lon, city_name=city)
    if not data: return JSONResponse(status_code=500, content={"error": "Weather fetch failed"})
    return data

@router.get("/trending")
async def get_trending():
    from .services.trending import fetch_trending_topics
    topics = await fetch_trending_topics()
    return {"trending_topics": topics}

@router.get("/analyze")
async def analyze_query(
    q: str = Query(..., description="Search Query"),
    city: str = Query("Unknown", description="User's City for Context"),
    lang: str = Query("English", description="Target Language for the output")
):
    api_key = get_next_key()
    if not api_key: return JSONResponse(status_code=500, content={"error": "API Key Missing."})

    real_articles = fetch_real_news(f"{q} {city}", limit=100)
    top_articles = real_articles[:5]
    remaining_articles = real_articles[5:]

    articles_context = json.dumps([
        {"title": a["title"], "source": a["source"], "time": a["time"], "url": a["url"]} 
        for a in top_articles
    ], ensure_ascii=False) if top_articles else "No specific RSS data found, use best real-world knowledge."

    prompt = f"""You are an expert, friendly AI news & research analyst. The user is in {city}. Output language: {lang}.
    Tone: Highly humanized, conversational, and easy to understand using simple words. AVOID robotic or overly academic jargon. Explain things as if talking to a curious friend.
    
    CRITICAL RULES (FAILURE TO FOLLOW WILL BREAK THE SYSTEM):
    - Do NOT give 1-line answers for deep or pro summaries. You MUST generate thick, rich content based on the topic's actual credibility and history.
    - If a section asks for "pro" or "older" or a "detailed_desc", you MUST write comprehensive paragraphs.
    
    1. SUMMARY MATRIX (Timeframe × Depth):
       You MUST generate exactly 9 summary variants. Do not artificially stretch things if there is no data, but if there is, GO DEEP.
       - "quick": A fast but solid overview (1-2 substantial paragraphs).
       - "deep": Analyzes the nuances (3-4 thick paragraphs).
       - "pro": A massive, essay-length explanation (5+ large paragraphs).
       - "older" variants MUST pull deep historical context, origins, and major milestones. Explain the COMPLETE story of how we got here.
       - Use '\\n\\n' to separate paragraphs naturally.
       
    2. TIMELINE (COMPLETE HISTORY): 
       - Sort STRICTLY from NEWEST to OLDEST (Latest events at the top).
       - Do NOT limit to 5 events. Give an EXHAUSTIVE history (10+ events if the topic is historic). Start from historical origins and milestones.
       - The 'detailed_desc' for each event MUST be long (2-3 paragraphs). NO 1-LINERS.
       
    3. FACT CHECK & DEBATE: 
       - Write deep, detailed points. Use '\\n\\n' for multiple paragraphs within a single point to make it comprehensive.
       
    4. REAL ARTICLES INJECTION: 
       - Process ALL 5 of these real articles: {articles_context}
       - Use the EXACT "title", "url", "source", and "time". DO NOT invent URLs.
       - Write a highly detailed, humanized explanation of the article in the 'content' field (at least 2 thick paragraphs).

    Analyze the topic: "{q}". 
    Return ONLY a raw JSON object EXACTLY like this:
    {{
        "summary": {{
            "this_week": {{ "quick": "...", "deep": "...", "pro": "..." }},
            "last_month": {{ "quick": "...", "deep": "...", "pro": "..." }},
            "older": {{ "quick": "...", "deep": "...", "pro": "..." }}
        }},
        "timeline": [
            {{"date": "Latest Date", "title": "Event", "brief": "Short summary.", "detailed_desc": "Detailed Para 1\\n\\nPara 2..."}}
        ],
        "debate": {{
            "for": ["Detailed point 1...\\n\\nMore elaboration...", "Detailed point 2..."],
            "against": ["Detailed point 1...", "Detailed point 2..."],
            "neutral": ["Detailed point 1...", "Detailed point 2..."]
        }},
        "factCheck": [
            {{"id": 1, "status": "true", "verdict": "True", "claim": "Common claim", "reality": "Detailed explanation.\\n\\nMore context."}}
        ],
        "articles": [
            {{
                "title": "Exact Title from RSS", "source": "Exact Source from RSS", "time": "Exact Time from RSS", "url": "Exact URL from RSS",
                "content": "Deep humanized explanation...\\n\\nMore details here."
            }}
        ]
    }}
    Do not include markdown blocks. Return only JSON."""

    try:
        text = generate_with_fallback(prompt, api_key, prioritize_pro=True)
        if not text: return JSONResponse(status_code=500, content={"error": "Models hit rate limits."})
             
        text = text.strip()
        bt = chr(96) * 3
        if f"{bt}json" in text: text = text.split(f"{bt}json")[1].split(bt)[0].strip()
        elif bt in text: text = text.split(bt)[1].split(bt)[0].strip()
        
        start_idx = text.find('{')
        end_idx = text.rfind('}')
        if start_idx != -1 and end_idx != -1: text = text[start_idx:end_idx+1]
        
        parsed_json = json.loads(text)
        
        if "articles" not in parsed_json:
            parsed_json["articles"] = []
            
        for art in remaining_articles:
            parsed_json["articles"].append({
                "title": art["title"],
                "source": art["source"],
                "time": art["time"],
                "content": art["description"] if art["description"] else "Detailed information is available in the full article link.",
                "url": art["url"]
            })
            
        return parsed_json
    except Exception as e:
        print(f"Analysis Generation Error: {e}")
        return JSONResponse(status_code=500, content={"error": "Failed to parse AI analysis."})

class ChatMessage(BaseModel):
    role: str
    text: str

class ChatRequest(BaseModel):
    message: str
    city: str = "Unknown"
    history: List[ChatMessage] = []

@router.post("/chat")
async def chat_with_ai(req: ChatRequest):
    api_key = get_next_key()
    if not api_key: return JSONResponse(status_code=500, content={"error": "API Key Missing."})

    history_text = "\n".join([f"{msg.role.upper()}: {msg.text}" for msg in req.history[-6:]]) if req.history else ""

    prompt = f"""You are a polite AI assistant with memory.
    User's Location: {req.city}
    --- RECENT CONVERSATION HISTORY ---
    {history_text}
    -----------------------------------
    User's New Message: "{req.message}"
    
    Rule: Base your answer on the context of the conversation history. Reply in the EXACT same language the user uses in their new message. Do NOT use markdown code blocks."""

    try:
        text = generate_with_fallback(prompt, api_key, prioritize_pro=False)
        if not text: return JSONResponse(status_code=500, content={"error": "AI is busy."})
        return {"reply": text.strip()}
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": "Failed to generate chat response."})