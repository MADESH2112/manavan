from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from supabase import create_client
import os

# ============================================================
# SUPABASE CONFIGURATION
# ⚠️ REPLACE THESE WITH YOUR OWN SUPABASE CREDENTIALS
# Find them at: Supabase Dashboard → Settings → API
# ============================================================
SUPABASE_URL = "YOUR_SUPABASE_URL_HERE"       # e.g., "https://abcdefghij.supabase.co"
SUPABASE_KEY = "YOUR_SUPABASE_ANON_KEY_HERE"   # e.g., "eyJhbGciOiJI..."

# Initialize Supabase client
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# Initialize Flask
app = Flask(__name__, static_folder='.', static_url_path='')
CORS(app)

# ==================== STATIC FILE ROUTES ====================

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory('.', path)

# ==================== AUTH ENDPOINTS ====================

@app.route('/api/signup', methods=['POST'])
def signup():
    data = request.json
    email = (data.get('email') or '').strip()
    password = (data.get('password') or '').strip()
    name = (data.get('name') or '').strip()

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    try:
        # Check if user already exists
        existing = supabase.table('users').select('id').eq('email', email).execute()
        if existing.data and len(existing.data) > 0:
            return jsonify({"error": "Email already exists"}), 409

        # Insert new user
        result = supabase.table('users').insert({
            "email": email,
            "password": password,
            "name": name
        }).execute()

        print(f"[SIGNUP] New user created: {email}")
        return jsonify({"message": "User created successfully"}), 201

    except Exception as e:
        print(f"[SIGNUP ERROR] {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    if not data:
        return jsonify({"error": "No data received"}), 400

    email = (data.get('email') or '').strip()
    password = (data.get('password') or '').strip()

    print(f"[LOGIN] Attempt for email='{email}'")

    try:
        # Query user by email
        result = supabase.table('users').select('*').eq('email', email).execute()

        if not result.data or len(result.data) == 0:
            print(f"[LOGIN] No user found with email '{email}'")
            return jsonify({"error": "No account found with this email. Please create an account first."}), 401

        user = result.data[0]

        # Check password
        if user['password'] != password:
            print(f"[LOGIN] Password mismatch for '{email}'")
            return jsonify({"error": "Incorrect password. Please try again."}), 401

        print(f"[LOGIN] Success for '{email}'")
        return jsonify({
            "message": "Login successful",
            "user": {
                "id": user['id'],
                "email": user['email'],
                "name": user.get('name') or user['email'].split('@')[0]
            }
        }), 200

    except Exception as e:
        print(f"[LOGIN ERROR] {str(e)}")
        return jsonify({"error": str(e)}), 500

# ==================== STATS ENDPOINT ====================

@app.route('/api/user-stats/<int:user_id>', methods=['GET'])
def get_stats(user_id):
    try:
        # Get count of analyses for this user
        analyses = supabase.table('analyses').select('*').eq('user_id', user_id).execute()
        
        total = len(analyses.data) if analyses.data else 0
        avg_score = 0
        recent_activity = []

        if total > 0:
            scores = [a['score'] for a in analyses.data if a.get('score')]
            avg_score = round(sum(scores) / len(scores)) if scores else 0
            
            # Get last 5 recent analyses
            for a in analyses.data[-5:]:
                recent_activity.append({
                    "date": a.get('analyzed_at', '')[:10],
                    "type": "Analysis",
                    "name": a.get('filename', 'Unknown'),
                    "score": a.get('score', 0)
                })

        stats = {
            "resumes_analyzed": total,
            "average_score": avg_score,
            "improvement_tips": total * 3,  # ~3 tips per analysis
            "recent_activity": recent_activity
        }
        return jsonify(stats), 200

    except Exception as e:
        print(f"[STATS ERROR] {str(e)}")
        # Return default stats if error
        return jsonify({
            "resumes_analyzed": 0,
            "average_score": 0,
            "improvement_tips": 0,
            "recent_activity": []
        }), 200

# ==================== UPLOAD & ANALYSIS ====================

@app.route('/api/upload', methods=['POST'])
def upload_file():
    if 'resume' not in request.files:
        return jsonify({"error": "No file part"}), 400

    file = request.files['resume']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    # Simulated analysis results
    analysis = {
        "score": 85,
        "breakdown": {
            "keywords": 92,
            "formatting": 65,
            "experience": 88,
            "education": 78
        },
        "keywords": [
            {"name": "Python", "status": "found", "count": 5},
            {"name": "Flask", "status": "found", "count": 3},
            {"name": "SQL", "status": "low", "count": 1},
            {"name": "Docker", "status": "missing", "count": 0}
        ],
        "improvements": [
            "Quantify your achievements with more metrics.",
            "Add a clear professional summary at the top.",
            "Include more keywords related to Cloud Engineering."
        ],
        "file_details": {
            "filename": file.filename,
            "uploaded_at": "Today"
        }
    }

    # Save analysis to Supabase
    try:
        # Get user from localStorage (passed via header or we skip)
        user_id = request.form.get('user_id')
        if user_id:
            supabase.table('analyses').insert({
                "user_id": int(user_id),
                "filename": file.filename,
                "score": analysis['score'],
                "breakdown": analysis['breakdown'],
                "keywords": analysis['keywords'],
                "improvements": analysis['improvements']
            }).execute()
            print(f"[UPLOAD] Analysis saved for user {user_id}")
    except Exception as e:
        print(f"[UPLOAD] Could not save analysis to DB: {e}")

    return jsonify({"success": True, "analysis": analysis}), 200

# ==================== SETTINGS ENDPOINTS ====================

@app.route('/api/update-profile', methods=['POST'])
def update_profile():
    data = request.json
    user_id = data.get('userId')
    name = (data.get('name') or '').strip()

    if not user_id:
        return jsonify({"error": "User ID is required"}), 400

    try:
        update_data = {"name": name}
        # Add optional fields if provided
        for field in ['phone', 'location', 'bio', 'role', 'company']:
            if data.get(field):
                update_data[field] = data[field].strip()

        supabase.table('users').update(update_data).eq('id', user_id).execute()
        print(f"[PROFILE] Updated profile for user {user_id}")
        return jsonify({"message": "Profile updated successfully"}), 200

    except Exception as e:
        print(f"[PROFILE ERROR] {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/change-password', methods=['POST'])
def change_password():
    data = request.json
    user_id = data.get('userId')
    current_password = (data.get('currentPassword') or '').strip()
    new_password = (data.get('newPassword') or '').strip()

    if not user_id or not current_password or not new_password:
        return jsonify({"error": "All fields are required"}), 400

    if len(new_password) < 8:
        return jsonify({"error": "New password must be at least 8 characters"}), 400

    try:
        # Verify current password
        result = supabase.table('users').select('password').eq('id', user_id).execute()

        if not result.data or len(result.data) == 0:
            return jsonify({"error": "User not found"}), 404

        if result.data[0]['password'] != current_password:
            return jsonify({"error": "Current password is incorrect"}), 401

        # Update password
        supabase.table('users').update({"password": new_password}).eq('id', user_id).execute()
        print(f"[SECURITY] Password changed for user {user_id}")
        return jsonify({"message": "Password updated successfully"}), 200

    except Exception as e:
        print(f"[PASSWORD ERROR] {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/delete-account', methods=['POST'])
def delete_account():
    data = request.json
    user_id = data.get('userId')

    if not user_id:
        return jsonify({"error": "User ID is required"}), 400

    try:
        supabase.table('users').delete().eq('id', user_id).execute()
        print(f"[ACCOUNT] Deleted account for user {user_id}")
        return jsonify({"message": "Account deleted successfully"}), 200

    except Exception as e:
        print(f"[ACCOUNT ERROR] {str(e)}")
        return jsonify({"error": str(e)}), 500

# ==================== START SERVER ====================

if __name__ == '__main__':
    print("="*50)
    print("  ResumeAI Server (Supabase Edition)")
    print(f"  Database: {SUPABASE_URL}")
    print("="*50)
    app.run(debug=True, port=5000)
