# 🚀 ResumeAI - Full Stack Web Application

A modern, premium full-stack web application for resume analysis with AI-powered feedback. Built with Python Flask backend and vanilla JavaScript frontend.

## ✨ Features

- 🔐 **User Authentication** - Sign up and login with email/password
- 📊 **Dynamic Dashboard** - Real-time user statistics and analytics
- 💾 **SQLite Database** - Persistent user data storage
- 🎨 **Premium UI/UX** - Modern, responsive design with smooth animations
- 🔄 **RESTful API** - Clean backend architecture
- ✅ **Real-time Validation** - Client-side form validation with visual feedback
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile

## 📁 Project Structure

```
stitch (8)/
├── app.py              # Flask backend server
├── app.js              # Frontend logic for index.html
├── script.js           # Frontend logic for code.html (alternative version)
├── index.html          # Main login/signup page (simple version)
├── code.html           # Alternative login/signup page (premium version)
├── dashboard.html      # User dashboard after login
├── styles.css          # Styles for code.html
├── users.db            # SQLite database (auto-generated)
└── README.md           # This file
```

## 🛠️ Tech Stack

### Backend
- **Python 3.13**
- **Flask 3.1.2** - Web framework
- **Flask-CORS 6.0.2** - Cross-Origin Resource Sharing
- **SQLite3** - Database (included in Python)

### Frontend
- **HTML5** - Structure
- **CSS3** - Styling with modern features (gradients, animations, flexbox)
- **Vanilla JavaScript** - Logic and API communication
- **Google Fonts (Inter)** - Typography

## 🚀 Installation & Setup

### Prerequisites
- Python 3.13+ installed
- Web browser (Chrome, Firefox, Edge, etc.)

### Step 1: Install Python Dependencies

```powershell
# Navigate to project directory
cd "c:\Users\Acer\Downloads\SD\stitch (8)"

# Install Flask and Flask-CORS
python -m pip install flask flask-cors
```

### Step 2: Start the Backend Server

```powershell
# Run the Flask server
python app.py
```

You should see:
```
 * Running on http://127.0.0.1:5000
 * Debug mode: on
```

### Step 3: Open the Application

Open your browser and navigate to:
- **Simple Version**: http://127.0.0.1:5000/index.html
- **Premium Version**: http://127.0.0.1:5000/code.html

## 📡 API Endpoints

### 1. User Registration
```
POST /api/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}

Response (201):
{
  "message": "User created successfully"
}
```

### 2. User Login
```
POST /api/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response (200):
{
  "message": "Login successful",
  "user": {
    "id": 1,
    "email": "john@example.com",
    "name": "John Doe"
  }
}
```

### 3. Get User Statistics
```
GET /api/user-stats/{user_id}

Response (200):
{
  "resumes_analyzed": 12,
  "average_score": 84,
  "improvement_tips": 45,
  "recent_activity": [...]
}
```

## 🎯 Usage Flow

1. **Sign Up**: Create a new account with name, email, and password
2. **Login**: Sign in with your credentials
3. **Dashboard**: View your stats and resume analysis history
4. **Logout**: Safely logout and clear session data

## 🔒 Security Features

- Password validation (minimum 8 characters)
- Email format validation
- SQL injection protection using parameterized queries
- CORS configuration for API security
- Client-side and server-side validation

## 🎨 Design Highlights

- **Modern Color Palette**: Blue gradients (#1E5EFF, #0D47D1)
- **Typography**: Inter font family for professional appearance
- **Animations**: Smooth transitions and hover effects
- **Responsive**: Mobile-first design approach
- **Accessibility**: ARIA labels and semantic HTML

## 📊 Database Schema

```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT
);
```

## 🔧 Development Notes

- **Hot Reload**: Flask runs in debug mode for development
- **Database**: SQLite database auto-created on first run
- **Static Files**: All HTML/CSS/JS served by Flask
- **LocalStorage**: User session persisted in browser

## 🐛 Testing

Test user accounts can be created through the UI or via API calls:

```powershell
# Create test user
Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/signup" -Method Post -Body '{"email":"test@example.com", "password":"password123", "name":"Test User"}' -ContentType "application/json"

# Login as test user
Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/login" -Method Post -Body '{"email":"test@example.com", "password":"password123"}' -ContentType "application/json"
```

## 🚧 Future Enhancements

- [ ] Password hashing (bcrypt)
- [ ] JWT token authentication
- [ ] File upload for resume analysis
- [ ] AI integration for resume scoring
- [ ] Email verification
- [ ] Password reset functionality
- [ ] User profile management
- [ ] Resume history tracking

## 📝 License

This project is for educational and demonstration purposes.

## 👨‍💻 Author

Built with ❤️ using Flask and Vanilla JavaScript

---

**Happy Coding! 🎉**
