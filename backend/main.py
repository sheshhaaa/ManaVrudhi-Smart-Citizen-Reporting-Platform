import os
import random
import uuid
from datetime import datetime, timedelta
from pathlib import Path
from typing import Optional

import requests
from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from backend.ai_service import answer_help_query, verify_issue_photo
from backend.database import (
    CATEGORY_DEPARTMENT_MAP,
    get_badge_for_points,
    get_connection,
    init_db,
)

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"
UPLOADS_DIR = BASE_DIR / "uploads"
SAMPLE_DIR = BASE_DIR / "sample_images"

UPLOADS_DIR.mkdir(exist_ok=True)
SAMPLE_DIR.mkdir(exist_ok=True)

app = FastAPI(title="ManaVrudhi API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve static assets & images
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")
app.mount("/sample_images", StaticFiles(directory=str(SAMPLE_DIR)), name="sample_images")
if FRONTEND_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(FRONTEND_DIR)), name="static")


@app.on_event("startup")
def on_startup():
    init_db()


@app.get("/")
def serve_home():
    index_file = FRONTEND_DIR / "index.html"
    if index_file.exists():
        return FileResponse(str(index_file))
    return {"message": "ManaVrudhi API is running. Add frontend/index.html to load the UI."}


def _clean_indian_phone(phone: str) -> str:
    digits = "".join(ch for ch in phone if ch.isdigit())
    return digits[-10:] if len(digits) >= 10 else digits


# -------------------- AUTH & OTP --------------------
class SendOTPRequest(BaseModel):
    phone: str


class VerifyOTPRequest(BaseModel):
    phone: str
    otp: str
    name: Optional[str] = "Citizen User"


@app.post("/api/auth/send-otp")
def send_otp(payload: SendOTPRequest):
    phone = payload.phone.strip()
    number = _clean_indian_phone(phone)
    if len(number) != 10:
        raise HTTPException(status_code=400, detail="Enter a valid 10-digit mobile number.")

    code = str(random.randint(100000, 999999))
    expires_at = (datetime.now() + timedelta(minutes=10)).isoformat()

    conn = get_connection()
    conn.execute(
        "INSERT OR REPLACE INTO otps (phone, code, expires_at) VALUES (?, ?, ?)",
        (number, code, expires_at),
    )
    conn.commit()
    conn.close()

    api_key = os.getenv("FAST2SMS_API_KEY", "").strip()
    if api_key:
        try:
            resp = requests.post(
                "https://www.fast2sms.com/dev/bulkV2",
                headers={"authorization": api_key},
                data={
                    "route": "q",
                    "message": f"Your ManaVrudhi OTP is {code}. Valid for 10 minutes.",
                    "language": "english",
                    "numbers": number,
                },
                timeout=10,
            )
            result = resp.json()
            if result.get("return"):
                return {
                    "success": True,
                    "message": f"OTP sent via SMS to +91 {number}.",
                }
            raise HTTPException(
                status_code=502,
                detail=f"Fast2SMS error: {result.get('message', 'SMS delivery failed')}",
            )
        except HTTPException:
            raise
        except Exception as exc:
            raise HTTPException(status_code=502, detail=f"SMS service error: {exc}")

    return {
        "success": True,
        "message": "OTP generated (demo fallback; set FAST2SMS_API_KEY in .env for real SMS).",
        "demo_otp": code,
    }


@app.post("/api/auth/verify-otp")
def verify_otp(payload: VerifyOTPRequest):
    number = _clean_indian_phone(payload.phone)
    otp = payload.otp.strip()

    conn = get_connection()
    row = conn.execute("SELECT * FROM otps WHERE phone = ?", (number,)).fetchone()
    if not row or row["code"] != otp:
        conn.close()
        raise HTTPException(status_code=400, detail="Invalid OTP. Please try again.")

    if datetime.fromisoformat(row["expires_at"]) < datetime.now():
        conn.execute("DELETE FROM otps WHERE phone = ?", (number,))
        conn.commit()
        conn.close()
        raise HTTPException(status_code=400, detail="OTP expired. Request a new OTP.")

    phone_key = f"+91{number}"
    user = conn.execute("SELECT * FROM users WHERE phone = ?", (phone_key,)).fetchone()
    if not user:
        display_name = (payload.name or "").strip() or f"Citizen {number[-4:]}"
        conn.execute(
            "INSERT INTO users (phone, name, points, badge, created_at) VALUES (?, ?, ?, ?, ?)",
            (phone_key, display_name, 10, "New Reporter", datetime.now().isoformat()),
        )
        conn.commit()
        user = conn.execute("SELECT * FROM users WHERE phone = ?", (phone_key,)).fetchone()

    conn.execute("DELETE FROM otps WHERE phone = ?", (number,))
    conn.commit()
    conn.close()
    return {"success": True, "user": dict(user)}


# -------------------- AI PHOTO VERIFY & HELP --------------------
@app.post("/api/ai/verify-photo")
async def api_verify_photo(
    category: str = Form(...),
    photo: UploadFile = File(...),
):
    content = await photo.read()
    return verify_issue_photo(content, category, photo.filename or "photo.jpg")


class AIHelpRequest(BaseModel):
    question: str
    lang: str = "en"


@app.post("/api/ai/help")
def api_ai_help(payload: AIHelpRequest):
    conn = get_connection()
    total = conn.execute("SELECT COUNT(*) FROM complaints").fetchone()[0]
    resolved = conn.execute("SELECT COUNT(*) FROM complaints WHERE status = 'Resolved'").fetchone()[0]
    escalated = conn.execute("SELECT COUNT(*) FROM complaints WHERE escalated = 1").fetchone()[0]
    conn.close()

    reply = answer_help_query(
        payload.question,
        payload.lang,
        {"total": total, "resolved": resolved, "escalated": escalated},
    )
    return {"reply": reply}


# -------------------- COMPLAINTS CRUD --------------------
def _save_upload(upload: UploadFile, prefix: str) -> str:
    ext = Path(upload.filename or "img.jpg").suffix.lower() or ".jpg"
    if ext not in {".jpg", ".jpeg", ".png", ".webp"}:
        ext = ".jpg"
    filename = f"{prefix}_{uuid.uuid4().hex[:10]}{ext}"
    dest = UPLOADS_DIR / filename
    with open(dest, "wb") as f:
        f.write(upload.file.read())
    return f"/uploads/{filename}"


@app.get("/api/complaints")
def list_complaints(
    category: Optional[str] = None,
    status: Optional[str] = None,
    user_phone: Optional[str] = None,
):
    conn = get_connection()
    query = "SELECT * FROM complaints WHERE 1=1"
    params = []

    if category and category != "All":
        query += " AND category = ?"
        params.append(category)
    if status and status != "All":
        query += " AND status = ?"
        params.append(status)
    if user_phone:
        query += " AND user_phone = ?"
        params.append(user_phone)

    query += " ORDER BY datetime(created_at) DESC"
    rows = conn.execute(query, params).fetchall()
    conn.close()
    return {"complaints": [dict(r) for r in rows]}


@app.get("/api/complaints/{complaint_id}")
def get_complaint(complaint_id: str):
    conn = get_connection()
    row = conn.execute("SELECT * FROM complaints WHERE id = ?", (complaint_id.strip(),)).fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Complaint ID not found.")
    return {"complaint": dict(row)}


@app.post("/api/complaints")
def create_complaint(
    user_phone: str = Form(...),
    category: str = Form(...),
    title: str = Form(...),
    description: str = Form(...),
    priority: str = Form("Medium"),
    lat: float = Form(17.4512),
    lng: float = Form(78.6819),
    address: str = Form("Hyderabad, Telangana"),
    ai_note: str = Form("AI Verified"),
    photo: Optional[UploadFile] = File(None),
):
    conn = get_connection()

    complaint_id = str(random.randint(100000, 999999))
    while conn.execute("SELECT 1 FROM complaints WHERE id = ?", (complaint_id,)).fetchone():
        complaint_id = str(random.randint(100000, 999999))

    before_image = _save_upload(photo, f"before_{complaint_id}") if photo else "/sample_images/pothole_before.jpg"
    department = CATEGORY_DEPARTMENT_MAP.get(category, "Municipal Operations")

    sla_hours = 12 if priority == "High" else (24 if priority == "Medium" else 48)
    now = datetime.now()
    sla_deadline = (now + timedelta(hours=sla_hours)).isoformat()

    conn.execute(
        """
        INSERT INTO complaints (
            id, user_phone, category, department, title, description, priority, status,
            lat, lng, address, before_image, after_image, ai_verified, ai_note,
            sla_deadline, escalated, upvotes, rating, created_at, resolved_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            complaint_id,
            user_phone,
            category,
            department,
            title.strip(),
            description.strip(),
            priority,
            "Pending",
            lat,
            lng,
            address.strip(),
            before_image,
            None,
            1,
            ai_note,
            sla_deadline,
            0,
            1,
            None,
            now.isoformat(),
            None,
        ),
    )

    user = conn.execute("SELECT * FROM users WHERE phone = ?", (user_phone,)).fetchone()
    if user:
        new_pts = user["points"] + 25
        conn.execute(
            "UPDATE users SET points = ?, badge = ? WHERE phone = ?",
            (new_pts, get_badge_for_points(new_pts), user_phone),
        )

    conn.commit()
    created = conn.execute("SELECT * FROM complaints WHERE id = ?", (complaint_id,)).fetchone()
    conn.close()
    return {"success": True, "complaint": dict(created)}


@app.patch("/api/complaints/{complaint_id}/status")
def update_complaint_status(
    complaint_id: str,
    status: str = Form(...),
    officer_code: str = Form(...),
    after_photo: Optional[UploadFile] = File(None),
):
    if officer_code.strip() != "ADMIN2026":
        raise HTTPException(status_code=403, detail="Invalid officer code.")

    conn = get_connection()
    row = conn.execute("SELECT * FROM complaints WHERE id = ?", (complaint_id,)).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Complaint not found.")

    after_image = row["after_image"]
    if after_photo and after_photo.filename:
        after_image = _save_upload(after_photo, f"after_{complaint_id}")

    if status == "Resolved":
        resolved_at = row["resolved_at"] or datetime.now().isoformat()
        conn.execute(
            "UPDATE complaints SET status = ?, after_image = ?, resolved_at = ? WHERE id = ?",
            (status, after_image, resolved_at, complaint_id),
        )
    else:
        conn.execute(
            "UPDATE complaints SET status = ? WHERE id = ?",
            (status, complaint_id),
        )

    conn.commit()
    updated = conn.execute("SELECT * FROM complaints WHERE id = ?", (complaint_id,)).fetchone()
    conn.close()
    return {"success": True, "complaint": dict(updated)}


@app.post("/api/complaints/{complaint_id}/upvote")
def upvote_complaint(complaint_id: str):
    conn = get_connection()
    row = conn.execute("SELECT * FROM complaints WHERE id = ?", (complaint_id,)).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Complaint not found.")

    new_count = row["upvotes"] + 1
    conn.execute("UPDATE complaints SET upvotes = ? WHERE id = ?", (new_count, complaint_id))
    conn.commit()
    conn.close()
    return {"success": True, "upvotes": new_count}


@app.post("/api/complaints/{complaint_id}/simulate-overdue")
def simulate_overdue(complaint_id: str):
    conn = get_connection()
    row = conn.execute("SELECT * FROM complaints WHERE id = ?", (complaint_id,)).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Complaint not found.")

    past_deadline = (datetime.now() - timedelta(minutes=15)).isoformat()
    conn.execute(
        "UPDATE complaints SET sla_deadline = ?, escalated = 1, status = 'Auto-Escalated' WHERE id = ?",
        (past_deadline, complaint_id),
    )
    conn.commit()
    updated = conn.execute("SELECT * FROM complaints WHERE id = ?", (complaint_id,)).fetchone()
    conn.close()
    return {"success": True, "complaint": dict(updated)}


@app.post("/api/complaints/{complaint_id}/resolve")
def resolve_complaint(
    complaint_id: str,
    photo: Optional[UploadFile] = File(None),
):
    conn = get_connection()
    row = conn.execute("SELECT * FROM complaints WHERE id = ?", (complaint_id,)).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Complaint not found.")

    after_image = _save_upload(photo, f"after_{complaint_id}") if photo else "/sample_images/pothole_after.jpg"
    conn.execute(
        "UPDATE complaints SET status = 'Resolved', after_image = ?, resolved_at = ? WHERE id = ?",
        (after_image, datetime.now().isoformat(), complaint_id),
    )
    conn.commit()
    updated = conn.execute("SELECT * FROM complaints WHERE id = ?", (complaint_id,)).fetchone()
    conn.close()
    return {"success": True, "complaint": dict(updated)}


class RatingRequest(BaseModel):
    rating: int


@app.post("/api/complaints/{complaint_id}/rate")
def rate_complaint(complaint_id: str, payload: RatingRequest):
    if payload.rating < 1 or payload.rating > 5:
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5.")

    conn = get_connection()
    row = conn.execute("SELECT * FROM complaints WHERE id = ?", (complaint_id,)).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Complaint not found.")

    conn.execute("UPDATE complaints SET rating = ? WHERE id = ?", (payload.rating, complaint_id))
    conn.commit()
    conn.close()
    return {"success": True, "rating": payload.rating}


# -------------------- ANALYTICS & LEADERBOARD --------------------
@app.get("/api/analytics")
def get_analytics(range: str = "all"):
    conn = get_connection()
    rows = [dict(r) for r in conn.execute("SELECT * FROM complaints").fetchall()]
    conn.close()

    now = datetime.now()
    if range == "7d":
        cutoff = now - timedelta(days=7)
        rows = [r for r in rows if datetime.fromisoformat(r["created_at"]) >= cutoff]
    elif range == "30d":
        cutoff = now - timedelta(days=30)
        rows = [r for r in rows if datetime.fromisoformat(r["created_at"]) >= cutoff]

    total = len(rows)
    resolved = sum(1 for r in rows if r["status"] == "Resolved")
    escalated = sum(1 for r in rows if r["escalated"] == 1 or r["status"] == "Auto-Escalated")
    pending = total - resolved

    by_category = {}
    by_status = {"Pending": 0, "In Progress": 0, "Resolved": 0, "Auto-Escalated": 0}
    dept_stats = {}

    for r in rows:
        cat = r["category"]
        by_category[cat] = by_category.get(cat, 0) + 1
        by_status[r["status"]] = by_status.get(r["status"], 0) + 1

        dept = r["department"]
        if dept not in dept_stats:
            dept_stats[dept] = {"department": dept, "total": 0, "resolved": 0, "ratings": []}
        dept_stats[dept]["total"] += 1
        if r["status"] == "Resolved":
            dept_stats[dept]["resolved"] += 1
        if r["rating"]:
            dept_stats[dept]["ratings"].append(r["rating"])

    scorecard = []
    for d in dept_stats.values():
        avg_rating = round(sum(d["ratings"]) / len(d["ratings"]), 1) if d["ratings"] else 0.0
        rate = round((d["resolved"] / d["total"]) * 100) if d["total"] else 0
        scorecard.append(
            {
                "department": d["department"],
                "total": d["total"],
                "resolved": d["resolved"],
                "resolution_rate": rate,
                "avg_rating": avg_rating,
            }
        )
    scorecard.sort(key=lambda x: (x["avg_rating"], x["resolution_rate"]), reverse=True)

    return {
        "range": range,
        "summary": {
            "total": total,
            "resolved": resolved,
            "pending": pending,
            "escalated": escalated,
            "resolution_rate": round((resolved / total) * 100) if total else 0,
        },
        "by_category": by_category,
        "by_status": by_status,
        "department_scorecard": scorecard,
    }


@app.get("/api/leaderboard")
def get_leaderboard():
    conn = get_connection()
    users = [
        dict(r)
        for r in conn.execute(
            "SELECT phone, name, points, badge FROM users ORDER BY points DESC LIMIT 10"
        ).fetchall()
    ]
    conn.close()
    return {"leaderboard": users}