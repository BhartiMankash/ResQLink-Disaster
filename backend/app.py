import os
import sqlite3
import json
from datetime import datetime
from flask import Flask, request, jsonify, g, send_from_directory
from flask_cors import CORS

app = Flask(__name__, static_folder=os.path.join(os.path.dirname(__file__), "..", "dist"), static_url_path="")
CORS(app)

DB_PATH = os.path.join(os.path.dirname(__file__), "resqlink.db")


def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(DB_PATH)
        g.db.row_factory = sqlite3.Row
        g.db.execute("PRAGMA journal_mode=WAL")
        g.db.execute("PRAGMA foreign_keys=ON")
    return g.db


@app.teardown_appcontext
def close_db(exc):
    db = g.pop("db", None)
    if db:
        db.close()


def dict_row(row):
    return dict(row) if row else None


def dict_rows(rows):
    return [dict(r) for r in rows]


# ──────────────────────── INIT DB ────────────────────────
def init_db():
    db = sqlite3.connect(DB_PATH)
    db.execute("PRAGMA journal_mode=WAL")
    db.execute("PRAGMA foreign_keys=ON")

    db.executescript("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('admin','ngo','citizen')),
        phone TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS alerts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT DEFAULT '',
        severity TEXT NOT NULL CHECK(severity IN ('critical','high','medium','low')),
        location TEXT DEFAULT '',
        status TEXT DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS shelters (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        type TEXT DEFAULT 'Primary',
        total_capacity INTEGER DEFAULT 0,
        occupied INTEGER DEFAULT 0,
        facilities TEXT DEFAULT '[]',
        lat REAL DEFAULT 0,
        lng REAL DEFAULT 0,
        status TEXT DEFAULT 'Active',
        address TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS volunteers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT DEFAULT '',
        skills TEXT DEFAULT '[]',
        status TEXT DEFAULT 'Active',
        missions INTEGER DEFAULT 0,
        location TEXT DEFAULT '',
        user_id INTEGER REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS resources (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        unit TEXT DEFAULT 'units',
        stock INTEGER DEFAULT 0,
        distributed INTEGER DEFAULT 0,
        allocated INTEGER DEFAULT 0,
        status TEXT DEFAULT 'Adequate',
        icon TEXT DEFAULT '📦'
    );

    CREATE TABLE IF NOT EXISTS ngos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        sector TEXT DEFAULT '',
        volunteers INTEGER DEFAULT 0,
        active_volunteers INTEGER DEFAULT 0,
        location TEXT DEFAULT '',
        status TEXT DEFAULT 'Online',
        contact TEXT DEFAULT '',
        missions INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS emergency_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER REFERENCES users(id),
        type TEXT NOT NULL,
        description TEXT DEFAULT '',
        status TEXT DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT DEFAULT '',
        type TEXT DEFAULT 'info',
        read INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS activity_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        action TEXT NOT NULL,
        target TEXT DEFAULT '',
        color TEXT DEFAULT 'bg-blue-500',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS disaster_zones (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        risk TEXT NOT NULL,
        color TEXT DEFAULT '#6b7280',
        zone_type TEXT DEFAULT '',
        population INTEGER DEFAULT 0,
        evacuated INTEGER DEFAULT 0,
        agencies TEXT DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS missions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        status TEXT DEFAULT 'Pending',
        progress INTEGER DEFAULT 0,
        volunteers INTEGER DEFAULT 0,
        priority TEXT DEFAULT 'medium'
    );

    CREATE TABLE IF NOT EXISTS predictions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        region TEXT NOT NULL,
        type TEXT NOT NULL,
        risk INTEGER DEFAULT 0,
        trend TEXT DEFAULT 'stable',
        rainfall TEXT DEFAULT '',
        factors TEXT DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        type TEXT DEFAULT 'General',
        status TEXT DEFAULT 'Ready',
        pages INTEGER DEFAULT 1,
        size TEXT DEFAULT '0 KB',
        date TEXT DEFAULT ''
    );
    """)

    # Seed data
    cur = db.cursor()
    if cur.execute("SELECT COUNT(*) FROM users").fetchone()[0] == 0:
        users = [
            ("Admin User", "admin@resqlink.com", "admin123", "admin", "+91-11-23456789"),
            ("NGO Manager", "ngo@resqlink.com", "ngo123", "ngo", "+91-11-23456790"),
            ("Rahul Citizen", "citizen@resqlink.com", "citizen123", "citizen", "+91-9876543210"),
        ]
        cur.executemany("INSERT INTO users (name, email, password, role, phone) VALUES (?,?,?,?,?)", users)

    if cur.execute("SELECT COUNT(*) FROM alerts").fetchone()[0] == 0:
        alerts = [
            ("Flash Flood Warning", "Water levels rising rapidly in Sector 7", "critical", "Sector 7"),
            ("Fire Outbreak", "Smoke spreading to residential zones", "high", "Industrial Area"),
            ("Heavy Rainfall Alert", "Expected 100mm+ rainfall in next 6 hours", "medium", "All Sectors"),
            ("Landslide Risk", "Slope stability under monitoring", "low", "Hill Area"),
        ]
        cur.executemany("INSERT INTO alerts (title, description, severity, location) VALUES (?,?,?,?)", alerts)

    if cur.execute("SELECT COUNT(*) FROM shelters").fetchone()[0] == 0:
        shelters = [
            ("Sector 5 Community Hall", "Primary", 500, 420, '["Food","Water","Medical","Power"]', 28.62, 77.21, "Active", "123 Main St, Sector 5"),
            ("Sector 8 Government School", "Secondary", 300, 275, '["Food","Water","Blankets"]', 28.63, 77.22, "Active", "45 Park Rd, Sector 8"),
            ("Industrial Area Warehouse", "Relief Camp", 1000, 310, '["Food","Water","Medical","Power","Sanitation"]', 28.61, 77.23, "Active", "78 Industrial Blvd"),
            ("Downtown Sports Complex", "Primary", 800, 780, '["Food","Water","Medical"]', 28.64, 77.20, "Near Full", "10 Stadium Ave"),
            ("Riverside Relief Camp", "Temporary", 200, 45, '["Water","Blankets"]', 28.60, 77.19, "Active", "Riverside Rd"),
            ("City Hospital Ground", "Medical", 150, 148, '["Food","Water","Medical"]', 28.65, 77.24, "Full", "Hospital Rd"),
            ("Sector 12 Park Ground", "Secondary", 400, 120, '["Food","Water"]', 28.625, 77.215, "Active", "Sector 12 Park"),
            ("North District School", "Temporary", 250, 0, '["Water","Blankets"]', 28.66, 77.25, "Empty", "North District"),
        ]
        cur.executemany("INSERT INTO shelters (name, type, total_capacity, occupied, facilities, lat, lng, status, address) VALUES (?,?,?,?,?,?,?,?,?)", shelters)

    if cur.execute("SELECT COUNT(*) FROM volunteers").fetchone()[0] == 0:
        volunteers = [
            ("Arjun Patel", "+91-9876543210", '["First Aid","Driving"]', "Active", 5, "Sector 5"),
            ("Priya Sharma", "+91-9876543211", '["Cooking","Logistics"]', "On Mission", 8, "Industrial Area"),
            ("Ravi Kumar", "+91-9876543212", '["Rescue","Swimming"]', "Active", 12, "Sector 7"),
            ("Ananya Reddy", "+91-9876543213", '["Medical","Communication"]', "On Mission", 6, "City Hospital"),
            ("Vikram Singh", "+91-9876543214", '["Heavy Lifting","Driving"]', "Off Duty", 3, "Sector 8"),
            ("Neha Gupta", "+91-9876543215", '["Counseling","First Aid"]', "Active", 7, "Sector 5"),
            ("Amit Joshi", "+91-9876543216", '["Rescue","Heavy Lifting"]', "On Mission", 10, "Riverside"),
            ("Sunita Devi", "+91-9876543217", '["Cooking","Childcare"]', "Active", 4, "Sector 12"),
        ]
        cur.executemany("INSERT INTO volunteers (name, phone, skills, status, missions, location) VALUES (?,?,?,?,?,?)", volunteers)

    if cur.execute("SELECT COUNT(*) FROM resources").fetchone()[0] == 0:
        resources = [
            ("Food Packets", "packets", 12400, 8600, 2000, "Adequate", "🍛"),
            ("Drinking Water", "liters", 45000, 32000, 8000, "Adequate", "💧"),
            ("Medicine Kits", "kits", 850, 620, 150, "Low", "💊"),
            ("Blankets", "pieces", 3200, 1800, 500, "Adequate", "🛏️"),
            ("Tents", "tents", 420, 280, 100, "Adequate", "⛺"),
            ("First Aid Kits", "kits", 1200, 890, 200, "Adequate", "🩹"),
            ("Sanitary Pads", "packs", 500, 310, 100, "Low", "🧼"),
            ("Flashlights", "units", 650, 200, 100, "Adequate", "🔦"),
        ]
        cur.executemany("INSERT INTO resources (name, unit, stock, distributed, allocated, status, icon) VALUES (?,?,?,?,?,?,?)", resources)

    if cur.execute("SELECT COUNT(*) FROM ngos").fetchone()[0] == 0:
        ngos = [
            ("Red Cross India", "Medical & Relief", 340, 280, "Sector 5 HQ", "Online", "+91-11-23456789", 120),
            ("SEEDS India", "Emergency Shelter", 210, 185, "Sector 8 Center", "Online", "+91-11-23456790", 85),
            ("Team Baleno", "Search & Rescue", 150, 140, "Industrial Area", "On Mission", "+91-11-23456791", 62),
            ("HelpAge India", "Elderly Care", 280, 200, "Sector 3 Center", "Online", "+91-11-23456792", 95),
            ("Doctors For You", "Medical Aid", 190, 175, "City Hospital", "On Mission", "+91-11-23456793", 78),
            ("Oxfam India", "Water & Sanitation", 120, 95, "Sector 12", "Online", "+91-11-23456794", 45),
            ("CARE India", "Food Distribution", 160, 150, "Riverside Camp", "Online", "+91-11-23456795", 72),
            ("Plan India", "Child Protection", 90, 80, "Downtown Center", "Offline", "+91-11-23456796", 38),
        ]
        cur.executemany("INSERT INTO ngos (name, sector, volunteers, active_volunteers, location, status, contact, missions) VALUES (?,?,?,?,?,?,?,?)", ngos)

    if cur.execute("SELECT COUNT(*) FROM notifications").fetchone()[0] == 0:
        notifs = [
            ("Flash Flood Warning", "Sector 7 - Water levels rising rapidly", "alert"),
            ("NGO Team Dispatched", "12 volunteers heading to Industrial Area", "info"),
            ("Shelter Capacity Update", "Sector 8 Ground - 80% full", "warning"),
            ("Resource Delivered", "500 food packets reached Sector 5", "success"),
            ("Fire Outbreak Report", "Industrial Area - Emergency response initiated", "alert"),
        ]
        cur.executemany("INSERT INTO notifications (title, description, type) VALUES (?,?,?)", notifs)

    if cur.execute("SELECT COUNT(*) FROM activity_log").fetchone()[0] == 0:
        activities = [
            ("NGO Team dispatched", "Sector 7 Flood Relief", "bg-blue-500"),
            ("Resource allocated", "500 Food Packets", "bg-green-500"),
            ("Alert escalated", "Fire - Industrial Area", "bg-red-500"),
            ("Volunteer registered", "Rahul Kumar", "bg-purple-500"),
            ("Shelter capacity updated", "Sector 8 Ground", "bg-yellow-500"),
        ]
        cur.executemany("INSERT INTO activity_log (action, target, color) VALUES (?,?,?)", activities)

    if cur.execute("SELECT COUNT(*) FROM disaster_zones").fetchone()[0] == 0:
        zones = [
            ("Sector 7 Riverside", "Critical", "#ef4444", "Flood Zone", 12000, 9800, '["NDRF","SDRF"]'),
            ("Industrial Area", "High", "#f97316", "Fire Hazard", 8500, 6200, '["Fire Dept","NGO"]'),
            ("Downtown Core", "High", "#f97316", "Structural Damage", 25000, 18000, '["Army","Police"]'),
            ("Sector 5 Residential", "Moderate", "#eab308", "Waterlogging", 15000, 4500, '["Municipal","NGO"]'),
            ("Sector 12 North", "Low", "#22c55e", "Safe Zone", 10000, 0, '["Police"]'),
            ("Highway Corridor", "Moderate", "#eab308", "Blocked Route", 0, 0, '["Traffic Police"]'),
            ("Sector 3 East", "Low", "#22c55e", "Shelter Hub", 5000, 0, '["NGO","Red Cross"]'),
            ("Riverside Bridge", "Critical", "#ef4444", "Structural Risk", 0, 2000, '["Army","NDRF"]'),
        ]
        cur.executemany("INSERT INTO disaster_zones (name, risk, color, zone_type, population, evacuated, agencies) VALUES (?,?,?,?,?,?,?)", zones)

    if cur.execute("SELECT COUNT(*) FROM missions").fetchone()[0] == 0:
        missions = [
            ("Flood Relief - Sector 7", "In Progress", 65, 12, "high"),
            ("Medical Camp - Sector 3", "Completed", 100, 8, "low"),
            ("Food Distribution - Sector 12", "Pending", 0, 0, "medium"),
            ("Rescue Operation - Hill Area", "In Progress", 30, 15, "high"),
        ]
        cur.executemany("INSERT INTO missions (name, status, progress, volunteers, priority) VALUES (?,?,?,?,?)", missions)

    if cur.execute("SELECT COUNT(*) FROM predictions").fetchone()[0] == 0:
        preds = [
            ("Sector 7", "Flood", 92, "rising", "120mm expected", '["River levels rising","Heavy rainfall forecast","Dam overflow risk"]'),
            ("Industrial Area", "Fire", 78, "stable", "N/A", '["Chemical storage nearby","Poor ventilation","Old wiring"]'),
            ("Downtown Core", "Earthquake", 45, "stable", "N/A", '["Seismic zone 3","Old buildings","Population density"]'),
            ("Hill Area", "Landslide", 85, "rising", "80mm expected", '["Soil saturation","Deforestation","Steep slopes"]'),
            ("Sector 12", "Flood", 30, "falling", "20mm expected", '["Good drainage","Low-lying area minimal"]'),
            ("Riverside", "Cyclone", 60, "rising", "150mm expected", '["Coastal proximity","Wind patterns","Storm tracking"]'),
        ]
        cur.executemany("INSERT INTO predictions (region, type, risk, trend, rainfall, factors) VALUES (?,?,?,?,?,?)", preds)

    if cur.execute("SELECT COUNT(*) FROM reports").fetchone()[0] == 0:
        reports = [
            ("Daily Disaster Summary", "Summary", "Ready", 4, "245 KB", "2025-06-25"),
            ("Sector 7 Flood Analysis", "Analysis", "Ready", 12, "1.2 MB", "2025-06-24"),
            ("Volunteer Activity Report", "Activity", "Processing", 8, "890 KB", "2025-06-24"),
            ("Resource Distribution Log", "Distribution", "Ready", 6, "567 KB", "2025-06-23"),
            ("NGO Performance Review", "Performance", "Ready", 15, "2.1 MB", "2025-06-22"),
            ("Monthly Risk Assessment", "Assessment", "Processing", 20, "3.5 MB", "2025-06-21"),
        ]
        cur.executemany("INSERT INTO reports (title, type, status, pages, size, date) VALUES (?,?,?,?,?,?)", reports)

    db.commit()
    db.close()


# ──────────────────────── AUTH ────────────────────────
@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json()
    email = data.get("email", "")
    password = data.get("password", "")
    db = get_db()
    user = db.execute("SELECT * FROM users WHERE email=? AND password=?", (email, password)).fetchone()
    if user:
        return jsonify({"success": True, "user": dict_row(user)})
    return jsonify({"success": False, "error": "Invalid email or password"}), 401


# ──────────────────────── USERS ────────────────────────
@app.route("/api/users", methods=["GET"])
def get_users():
    db = get_db()
    users = db.execute("SELECT id, name, email, role, phone, created_at FROM users").fetchall()
    return jsonify(dict_rows(users))


# ──────────────────────── ALERTS ────────────────────────
@app.route("/api/alerts", methods=["GET"])
def get_alerts():
    db = get_db()
    alerts = db.execute("SELECT * FROM alerts ORDER BY created_at DESC").fetchall()
    return jsonify(dict_rows(alerts))


@app.route("/api/alerts", methods=["POST"])
def create_alert():
    data = request.get_json()
    db = get_db()
    db.execute("INSERT INTO alerts (title, description, severity, location) VALUES (?,?,?,?)",
               (data["title"], data.get("description", ""), data["severity"], data.get("location", "")))
    db.commit()
    return jsonify({"success": True}), 201


@app.route("/api/alerts/<int:alert_id>", methods=["DELETE"])
def delete_alert(alert_id):
    db = get_db()
    db.execute("DELETE FROM alerts WHERE id=?", (alert_id,))
    db.commit()
    return jsonify({"success": True})


# ──────────────────────── SHELTERS ────────────────────────
@app.route("/api/shelters", methods=["GET"])
def get_shelters():
    db = get_db()
    shelters = db.execute("SELECT * FROM shelters").fetchall()
    result = []
    for s in shelters:
        d = dict_row(s)
        d["facilities"] = json.loads(d["facilities"]) if d["facilities"] else []
        result.append(d)
    return jsonify(result)


@app.route("/api/shelters", methods=["POST"])
def create_shelter():
    data = request.get_json()
    db = get_db()
    db.execute("INSERT INTO shelters (name, type, total_capacity, occupied, facilities, lat, lng, status, address) VALUES (?,?,?,?,?,?,?,?,?)",
               (data["name"], data.get("type", "Primary"), data.get("total_capacity", 0), data.get("occupied", 0),
                json.dumps(data.get("facilities", [])), data.get("lat", 0), data.get("lng", 0),
                data.get("status", "Active"), data.get("address", "")))
    db.commit()
    return jsonify({"success": True}), 201


@app.route("/api/shelters/<int:shelter_id>", methods=["PUT"])
def update_shelter(shelter_id):
    data = request.get_json()
    db = get_db()
    db.execute("UPDATE shelters SET name=?, type=?, total_capacity=?, occupied=?, facilities=?, status=? WHERE id=?",
               (data["name"], data.get("type", "Primary"), data.get("total_capacity", 0), data.get("occupied", 0),
                json.dumps(data.get("facilities", [])), data.get("status", "Active"), shelter_id))
    db.commit()
    return jsonify({"success": True})


@app.route("/api/shelters/<int:shelter_id>", methods=["DELETE"])
def delete_shelter(shelter_id):
    db = get_db()
    db.execute("DELETE FROM shelters WHERE id=?", (shelter_id,))
    db.commit()
    return jsonify({"success": True})


# ──────────────────────── VOLUNTEERS ────────────────────────
@app.route("/api/volunteers", methods=["GET"])
def get_volunteers():
    db = get_db()
    vols = db.execute("SELECT * FROM volunteers").fetchall()
    result = []
    for v in vols:
        d = dict_row(v)
        d["skills"] = json.loads(d["skills"]) if d["skills"] else []
        result.append(d)
    return jsonify(result)


@app.route("/api/volunteers", methods=["POST"])
def create_volunteer():
    data = request.get_json()
    db = get_db()
    db.execute("INSERT INTO volunteers (name, phone, skills, status, missions, location) VALUES (?,?,?,?,?,?)",
               (data["name"], data.get("phone", ""), json.dumps(data.get("skills", [])),
                data.get("status", "Active"), data.get("missions", 0), data.get("location", "")))
    db.commit()
    return jsonify({"success": True}), 201


@app.route("/api/volunteers/<int:vol_id>", methods=["PUT"])
def update_volunteer(vol_id):
    data = request.get_json()
    db = get_db()
    db.execute("UPDATE volunteers SET name=?, phone=?, skills=?, status=?, missions=?, location=? WHERE id=?",
               (data["name"], data.get("phone", ""), json.dumps(data.get("skills", [])),
                data.get("status", "Active"), data.get("missions", 0), data.get("location", ""), vol_id))
    db.commit()
    return jsonify({"success": True})


@app.route("/api/volunteers/<int:vol_id>", methods=["DELETE"])
def delete_volunteer(vol_id):
    db = get_db()
    db.execute("DELETE FROM volunteers WHERE id=?", (vol_id,))
    db.commit()
    return jsonify({"success": True})


# ──────────────────────── RESOURCES ────────────────────────
@app.route("/api/resources", methods=["GET"])
def get_resources():
    db = get_db()
    resources = db.execute("SELECT * FROM resources").fetchall()
    return jsonify(dict_rows(resources))


@app.route("/api/resources", methods=["POST"])
def create_resource():
    data = request.get_json()
    db = get_db()
    db.execute("INSERT INTO resources (name, unit, stock, distributed, allocated, status, icon) VALUES (?,?,?,?,?,?,?)",
               (data["name"], data.get("unit", "units"), data.get("stock", 0), data.get("distributed", 0),
                data.get("allocated", 0), data.get("status", "Adequate"), data.get("icon", "📦")))
    db.commit()
    return jsonify({"success": True}), 201


@app.route("/api/resources/<int:res_id>", methods=["PUT"])
def update_resource(res_id):
    data = request.get_json()
    db = get_db()
    db.execute("UPDATE resources SET name=?, unit=?, stock=?, distributed=?, allocated=?, status=? WHERE id=?",
               (data["name"], data.get("unit", "units"), data.get("stock", 0), data.get("distributed", 0),
                data.get("allocated", 0), data.get("status", "Adequate"), res_id))
    db.commit()
    return jsonify({"success": True})


# ──────────────────────── NGOs ────────────────────────
@app.route("/api/ngos", methods=["GET"])
def get_ngos():
    db = get_db()
    ngos = db.execute("SELECT * FROM ngos").fetchall()
    return jsonify(dict_rows(ngos))


@app.route("/api/ngos", methods=["POST"])
def create_ngo():
    data = request.get_json()
    db = get_db()
    db.execute("INSERT INTO ngos (name, sector, volunteers, active_volunteers, location, status, contact, missions) VALUES (?,?,?,?,?,?,?,?)",
               (data["name"], data.get("sector", ""), data.get("volunteers", 0), data.get("active_volunteers", 0),
                data.get("location", ""), data.get("status", "Online"), data.get("contact", ""), data.get("missions", 0)))
    db.commit()
    return jsonify({"success": True}), 201


# ──────────────────────── EMERGENCY REQUESTS ────────────────────────
@app.route("/api/emergency", methods=["POST"])
def create_emergency():
    data = request.get_json()
    db = get_db()
    db.execute("INSERT INTO emergency_requests (user_id, type, description) VALUES (?,?,?)",
               (data.get("user_id", 1), data["type"], data.get("description", "")))
    db.commit()
    return jsonify({"success": True, "message": "Emergency request submitted. Help is on the way!"}), 201


@app.route("/api/emergency", methods=["GET"])
def get_emergency():
    db = get_db()
    reqs = db.execute("SELECT * FROM emergency_requests ORDER BY created_at DESC").fetchall()
    return jsonify(dict_rows(reqs))


# ──────────────────────── NOTIFICATIONS ────────────────────────
@app.route("/api/notifications", methods=["GET"])
def get_notifications():
    db = get_db()
    notifs = db.execute("SELECT * FROM notifications ORDER BY created_at DESC").fetchall()
    return jsonify(dict_rows(notifs))


@app.route("/api/notifications/read", methods=["PUT"])
def mark_all_read():
    db = get_db()
    db.execute("UPDATE notifications SET read=1")
    db.commit()
    return jsonify({"success": True})


# ──────────────────────── ACTIVITY ────────────────────────
@app.route("/api/activity", methods=["GET"])
def get_activity():
    db = get_db()
    activities = db.execute("SELECT * FROM activity_log ORDER BY created_at DESC LIMIT 10").fetchall()
    return jsonify(dict_rows(activities))


@app.route("/api/activity", methods=["POST"])
def create_activity():
    data = request.get_json()
    db = get_db()
    db.execute("INSERT INTO activity_log (action, target, color) VALUES (?,?,?)",
               (data["action"], data.get("target", ""), data.get("color", "bg-blue-500")))
    db.commit()
    return jsonify({"success": True}), 201


# ──────────────────────── DISASTER ZONES ────────────────────────
@app.route("/api/zones", methods=["GET"])
def get_zones():
    db = get_db()
    zones = db.execute("SELECT * FROM disaster_zones").fetchall()
    result = []
    for z in zones:
        d = dict_row(z)
        d["agencies"] = json.loads(d["agencies"]) if d["agencies"] else []
        result.append(d)
    return jsonify(result)


# ──────────────────────── MISSIONS ────────────────────────
@app.route("/api/missions", methods=["GET"])
def get_missions():
    db = get_db()
    missions = db.execute("SELECT * FROM missions").fetchall()
    return jsonify(dict_rows(missions))


@app.route("/api/missions", methods=["POST"])
def create_mission():
    data = request.get_json()
    db = get_db()
    db.execute("INSERT INTO missions (name, status, progress, volunteers, priority) VALUES (?,?,?,?,?)",
               (data["name"], data.get("status", "Pending"), data.get("progress", 0),
                data.get("volunteers", 0), data.get("priority", "medium")))
    db.commit()
    return jsonify({"success": True}), 201


# ──────────────────────── PREDICTIONS ────────────────────────
@app.route("/api/predictions", methods=["GET"])
def get_predictions():
    db = get_db()
    preds = db.execute("SELECT * FROM predictions").fetchall()
    result = []
    for p in preds:
        d = dict_row(p)
        d["factors"] = json.loads(d["factors"]) if d["factors"] else []
        result.append(d)
    return jsonify(result)


# ──────────────────────── REPORTS ────────────────────────
@app.route("/api/reports", methods=["GET"])
def get_reports():
    db = get_db()
    reports = db.execute("SELECT * FROM reports ORDER BY date DESC").fetchall()
    return jsonify(dict_rows(reports))


@app.route("/api/reports", methods=["POST"])
def create_report():
    data = request.get_json()
    db = get_db()
    db.execute("INSERT INTO reports (title, type, status, pages, size, date) VALUES (?,?,?,?,?,?)",
               (data["title"], data.get("type", "General"), data.get("status", "Processing"),
                data.get("pages", 1), data.get("size", "0 KB"), data.get("date", datetime.now().strftime("%Y-%m-%d"))))
    db.commit()
    return jsonify({"success": True}), 201


@app.route("/api/reports/<int:report_id>", methods=["PUT"])
def update_report(report_id):
    data = request.get_json()
    db = get_db()
    db.execute("UPDATE reports SET title=?, type=?, status=?, pages=?, size=? WHERE id=?",
               (data["title"], data.get("type", "General"), data.get("status", "Ready"),
                data.get("pages", 1), data.get("size", "0 KB"), report_id))
    db.commit()
    return jsonify({"success": True})


@app.route("/api/reports/<int:report_id>", methods=["DELETE"])
def delete_report(report_id):
    db = get_db()
    db.execute("DELETE FROM reports WHERE id=?", (report_id,))
    db.commit()
    return jsonify({"success": True})


# ──────────────────────── ZONES CRUD ────────────────────────
@app.route("/api/zones", methods=["POST"])
def create_zone():
    data = request.get_json()
    db = get_db()
    db.execute("INSERT INTO disaster_zones (name, risk, color, zone_type, population, evacuated, agencies) VALUES (?,?,?,?,?,?,?)",
               (data["name"], data.get("risk", "Low"), data.get("color", "#6b7280"),
                data.get("zone_type", ""), data.get("population", 0), data.get("evacuated", 0),
                json.dumps(data.get("agencies", []))))
    db.commit()
    return jsonify({"success": True}), 201


@app.route("/api/zones/<int:zone_id>", methods=["PUT"])
def update_zone(zone_id):
    data = request.get_json()
    db = get_db()
    db.execute("UPDATE disaster_zones SET name=?, risk=?, color=?, zone_type=?, population=?, evacuated=?, agencies=? WHERE id=?",
               (data["name"], data.get("risk", "Low"), data.get("color", "#6b7280"),
                data.get("zone_type", ""), data.get("population", 0), data.get("evacuated", 0),
                json.dumps(data.get("agencies", [])), zone_id))
    db.commit()
    return jsonify({"success": True})


@app.route("/api/zones/<int:zone_id>", methods=["DELETE"])
def delete_zone(zone_id):
    db = get_db()
    db.execute("DELETE FROM disaster_zones WHERE id=?", (zone_id,))
    db.commit()
    return jsonify({"success": True})


# ──────────────────────── MISSIONS CRUD ────────────────────────
@app.route("/api/missions/<int:mission_id>", methods=["PUT"])
def update_mission(mission_id):
    data = request.get_json()
    db = get_db()
    db.execute("UPDATE missions SET name=?, status=?, progress=?, volunteers=?, priority=? WHERE id=?",
               (data["name"], data.get("status", "Pending"), data.get("progress", 0),
                data.get("volunteers", 0), data.get("priority", "medium"), mission_id))
    db.commit()
    return jsonify({"success": True})


@app.route("/api/missions/<int:mission_id>", methods=["DELETE"])
def delete_mission(mission_id):
    db = get_db()
    db.execute("DELETE FROM missions WHERE id=?", (mission_id,))
    db.commit()
    return jsonify({"success": True})


# ──────────────────────── ALERTS UPDATE ────────────────────────
@app.route("/api/alerts/<int:alert_id>", methods=["PUT"])
def update_alert(alert_id):
    data = request.get_json()
    db = get_db()
    db.execute("UPDATE alerts SET title=?, description=?, severity=?, location=?, status=? WHERE id=?",
               (data["title"], data.get("description", ""), data["severity"],
                data.get("location", ""), data.get("status", "active"), alert_id))
    db.commit()
    return jsonify({"success": True})


# ──────────────────────── RESOURCES DELETE ────────────────────────
@app.route("/api/resources/<int:res_id>", methods=["DELETE"])
def delete_resource(res_id):
    db = get_db()
    db.execute("DELETE FROM resources WHERE id=?", (res_id,))
    db.commit()
    return jsonify({"success": True})


# ──────────────────────── STATS ────────────────────────
@app.route("/api/stats", methods=["GET"])
def get_stats():
    db = get_db()
    return jsonify({
        "total_alerts": db.execute("SELECT COUNT(*) FROM alerts WHERE status='active'").fetchone()[0],
        "total_shelters": db.execute("SELECT COUNT(*) FROM shelters").fetchone()[0],
        "total_volunteers": db.execute("SELECT COUNT(*) FROM volunteers").fetchone()[0],
        "total_ngos": db.execute("SELECT COUNT(*) FROM ngos").fetchone()[0],
        "total_resources": db.execute("SELECT COUNT(*) FROM resources").fetchone()[0],
        "affected_areas": db.execute("SELECT COUNT(DISTINCT location) FROM alerts").fetchone()[0],
        "ngos_online": db.execute("SELECT COUNT(*) FROM ngos WHERE status='Online'").fetchone()[0],
        "emergency_requests": db.execute("SELECT COUNT(*) FROM emergency_requests").fetchone()[0],
    })


# ──────────────────────── SERVE REACT ────────────────────────
@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_react(path):
    dist = os.path.join(os.path.dirname(__file__), "..", "dist")
    if path and os.path.exists(os.path.join(dist, path)):
        return send_from_directory(dist, path)
    return send_from_directory(dist, "index.html")


if __name__ == "__main__":
    init_db()
    print("Database initialized at", DB_PATH)
    print("Server running at http://localhost:5000")
    app.run(host="0.0.0.0", port=5000, debug=False)
