
import sqlite3
from datetime import datetime, timedelta
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = BASE_DIR / "mana_vrudhi.db"

CATEGORY_DEPARTMENT_MAP = {
    "Potholes": "Roads & Buildings",
    "Traffic Signals": "Traffic Engineering",
    "Illegal Construction": "Town Planning",
    "Streetlights": "Electrical & Streetlights",
    "Garbage Overflow": "Solid Waste Management",
    "Water Pipeline Leak": "Water Works Dept",
    "Electricity": "Power Distribution",
    "Sanitation": "Public Health & Sanitation",
    "Drainage": "Stormwater & Drainage",
    "Public Facility": "Parks & Civic Amenities",
}


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def get_badge_for_points(points: int) -> str:
    if points >= 200:
        return "Civic Champion"
    if points >= 100:
        return "Area Watchdog"
    if points >= 40:
        return "Active Citizen"
    return "New Reporter"


def init_db():
    conn = get_connection()
    cur = conn.cursor()

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            phone TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            points INTEGER DEFAULT 0,
            badge TEXT DEFAULT 'New Reporter',
            created_at TEXT NOT NULL
        )
        """
    )

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS otps (
            phone TEXT PRIMARY KEY,
            code TEXT NOT NULL,
            expires_at TEXT NOT NULL
        )
        """
    )

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS complaints (
            id TEXT PRIMARY KEY,
            user_phone TEXT NOT NULL,
            category TEXT NOT NULL,
            department TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            priority TEXT NOT NULL,
            status TEXT NOT NULL,
            lat REAL NOT NULL,
            lng REAL NOT NULL,
            address TEXT NOT NULL,
            before_image TEXT,
            after_image TEXT,
            ai_verified INTEGER DEFAULT 1,
            ai_note TEXT,
            sla_deadline TEXT NOT NULL,
            escalated INTEGER DEFAULT 0,
            upvotes INTEGER DEFAULT 1,
            rating INTEGER,
            created_at TEXT NOT NULL,
            resolved_at TEXT
        )
        """
    )

    conn.commit()
    seed_demo_data(conn)
    conn.close()


def seed_demo_data(conn: sqlite3.Connection):
    cur = conn.cursor()
    existing = cur.execute("SELECT COUNT(*) FROM complaints").fetchone()[0]
    if existing > 0:
        return

    now = datetime.now()

    demo_users = [
        ("+919800000001", "Ananya Reddy", 240, "Civic Champion", (now - timedelta(days=60)).isoformat()),
        ("+919800000002", "Karthik Rao", 185, "Area Watchdog", (now - timedelta(days=45)).isoformat()),
        ("+919800000003", "Sravani K.", 130, "Area Watchdog", (now - timedelta(days=30)).isoformat()),
        ("+919800000004", "Mahesh Babu V.", 75, "Active Citizen", (now - timedelta(days=15)).isoformat()),
    ]
    cur.executemany(
        "INSERT OR IGNORE INTO users (phone, name, points, badge, created_at) VALUES (?, ?, ?, ?, ?)",
        demo_users,
    )

    # Seed realistic cases across 7d, 30d, and >30d so Analytics filters & Before/After sliders work immediately
    demo_complaints = [
        (
            "482910",
            "+919800000001",
            "Potholes",
            "Roads & Buildings",
            "Deep pothole near Ghatkesar Bus Stand",
            "Large crater causing two-wheeler skids during rain. Reported multiple times before patching.",
            "High",
            "Resolved",
            17.4512,
            78.6819,
            "Ghatkesar Main Road, Hyderabad",
            "/sample_images/pothole_before.jpg",
            "/sample_images/pothole_after.jpg",
            1,
            "AI Verified: Road surface damage detected (96% confidence).",
            (now - timedelta(days=2)).isoformat(),
            0,
            24,
            5,
            (now - timedelta(days=4)).isoformat(),
            (now - timedelta(days=2, hours=5)).isoformat(),
        ),
        (
            "739204",
            "+919800000002",
            "Garbage Overflow",
            "Solid Waste Management",
            "Overflowing community bin at Market Junction",
            "Garbage bin has not been cleared for 3 days, attracting stray animals and blocking footpath.",
            "High",
            "Resolved",
            17.4480,
            78.6750,
            "Market Junction, Yamnampet",
            "/sample_images/garbage_before.jpg",
            "/sample_images/garbage_after.jpg",
            1,
            "AI Verified: Waste pileup confirmed (94% confidence).",
            (now - timedelta(days=9)).isoformat(),
            0,
            19,
            4,
            (now - timedelta(days=11)).isoformat(),
            (now - timedelta(days=10)).isoformat(),
        ),
        (
            "518392",
            "+919800000003",
            "Streetlights",
            "Electrical & Streetlights",
            "Dark stretch with 4 dead LED streetlights",
            "Complete blackout near college bus stop after 7 PM, unsafe for commuters.",
            "Medium",
            "Resolved",
            17.4561,
            78.6695,
            "SNIST Approach Road, Yamnampet",
            "/sample_images/streetlight_before.jpg",
            "/sample_images/streetlight_after.jpg",
            1,
            "AI Verified: Low-visibility street lighting issue (91% confidence).",
            (now - timedelta(days=34)).isoformat(),
            0,
            15,
            5,
            (now - timedelta(days=38)).isoformat(),
            (now - timedelta(days=35)).isoformat(),
        ),
        (
            "604128",
            "+919800000001",
            "Traffic Signals",
            "Traffic Engineering",
            "Red/Green signal stuck at ORR Exit Junction",
            "Traffic light flickering on red continuously causing 15-minute bottlenecks during peak hours.",
            "High",
            "In Progress",
            17.4425,
            78.6884,
            "ORR Exit 9, Ghatkesar",
            "/sample_images/traffic_signal.jpg",
            None,
            1,
            "AI Verified: Traffic signal unit identified (95% confidence).",
            (now + timedelta(hours=14, minutes=30)).isoformat(),
            0,
            31,
            None,
            (now - timedelta(days=1, hours=6)).isoformat(),
            None,
        ),
        (
            "892341",
            "+919800000004",
            "Water Pipeline Leak",
            "Water Works Dept",
            "Burst drinking water main flooding lane",
            "Clean drinking water gushing continuously from underground pipe crack since morning.",
            "High",
            "Pending",
            17.4540,
            78.6782,
            "Colony Road 3, Yamnampet",
            "/sample_images/water_leak.jpg",
            None,
            1,
            "AI Verified: Pipeline leak & surface water detected (93% confidence).",
            (now + timedelta(hours=9, minutes=15)).isoformat(),
            0,
            12,
            None,
            (now - timedelta(hours=14)).isoformat(),
            None,
        ),
        (
            "341907",
            "+919800000002",
            "Illegal Construction",
            "Town Planning",
            "Footpath encroachment & unapproved shed",
            "Commercial material dumped across pedestrian walkway with unauthorized pillar work.",
            "Medium",
            "Auto-Escalated",
            17.4495,
            78.6831,
            "Station Road, Ghatkesar",
            "/sample_images/illegal_construction.jpg",
            None,
            1,
            "AI Verified: Active construction encroachment detected (90% confidence).",
            (now - timedelta(hours=3)).isoformat(),
            1,
            27,
            None,
            (now - timedelta(days=5)).isoformat(),
            None,
        ),
        (
            "219485",
            "+919800000003",
            "Drainage",
            "Stormwater & Drainage",
            "Blocked stormwater culvert overflowing",
            "Drainage grate completely clogged with plastic and silt causing foul smell.",
            "Medium",
            "In Progress",
            17.4460,
            78.6720,
            "Shanti Nagar Cross, Ghatkesar",
            "/sample_images/drainage.jpg",
            None,
            1,
            "AI Verified: Stormwater blockage detected (92% confidence).",
            (now + timedelta(hours=26)).isoformat(),
            0,
            9,
            None,
            (now - timedelta(days=18)).isoformat(),
            None,
        ),
        (
            "905612",
            "+919800000004",
            "Electricity",
            "Power Distribution",
            "Low-hanging sparking overhead cable",
            "Insulator loose on pole near grocery shop, sparking whenever wind blows.",
            "High",
            "Pending",
            17.4528,
            78.6850,
            "Nehru Nagar, Ghatkesar",
            "/sample_images/electricity.jpg",
            None,
            1,
            "AI Verified: Electrical pole/cable hazard detected (94% confidence).",
            (now + timedelta(hours=5, minutes=45)).isoformat(),
            0,
            18,
            None,
            (now - timedelta(days=2)).isoformat(),
            None,
        ),
    ]

    cur.executemany(
        """
        INSERT INTO complaints (
            id, user_phone, category, department, title, description, priority, status,
            lat, lng, address, before_image, after_image, ai_verified, ai_note,
            sla_deadline, escalated, upvotes, rating, created_at, resolved_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        demo_complaints,
    )
    conn.commit()