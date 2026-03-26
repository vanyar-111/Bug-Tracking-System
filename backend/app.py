from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import hashlib
import jwt
from datetime import datetime, timedelta, timezone
from functools import wraps

app = Flask(__name__)
app.secret_key = 'your-secret-key-here-change-in-production'
CORS(app, origins=["http://localhost:3000", "http://localhost:5173"], supports_credentials=True)

JWT_SECRET = 'your-jwt-secret-change-in-production'
JWT_EXPIRY_HOURS = 24

# ==================== DATABASE HELPER ====================
def get_db():
    conn = sqlite3.connect('database.db')
    conn.row_factory = sqlite3.Row
    return conn

# ==================== JWT HELPERS ====================
def create_token(user):
    payload = {
        'user_id': user['id'],
        'name': user['name'],
        'email': user['email'],
        'role': user['role'],
        'exp': datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRY_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm='HS256')

def decode_token(token):
    return jwt.decode(token, JWT_SECRET, algorithms=['HS256'])

# ==================== DECORATORS ====================
def login_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get('Authorization', '')
        if not auth_header.startswith('Bearer '):
            return jsonify({'error': 'Missing or invalid token'}), 401
        token = auth_header.split(' ')[1]
        try:
            payload = decode_token(token)
            request.current_user = payload
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Token expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': 'Invalid token'}), 401
        return f(*args, **kwargs)
    return decorated

def role_required(roles):
    def decorator(f):
        @wraps(f)
        def decorated(*args, **kwargs):
            if request.current_user.get('role') not in roles:
                return jsonify({'error': 'Access denied'}), 403
            return f(*args, **kwargs)
        return decorated
    return decorator

# ==================== HELPER FUNCTIONS ====================
def add_bug_history(db, bug_id, field_changed, old_value, new_value, changed_by):
    db.execute('''
        INSERT INTO bug_history (bug_id, field_changed, old_value, new_value, changed_by)
        VALUES (?, ?, ?, ?, ?)
    ''', (bug_id, field_changed, old_value, new_value, changed_by))

def row_to_dict(row):
    return dict(row) if row else None

def rows_to_list(rows):
    return [dict(r) for r in rows]

# ==================== AUTH ROUTES ====================

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json(force=True, silent=True) or {}
    name     = data.get('name', '').strip()
    email    = data.get('email', '').strip()
    password = data.get('password', '')
    role     = data.get('role', '').lower()

    if not all([name, email, password, role]):
        return jsonify({'error': 'All fields are required'}), 400

    if role not in ['admin', 'developer', 'tester']:
        return jsonify({'error': 'Invalid role'}), 400

    hashed_password = hashlib.sha256(password.encode()).hexdigest()

    db = get_db()
    try:
        cursor = db.execute('''
            INSERT INTO users (name, email, password, role)
            VALUES (?, ?, ?, ?)
        ''', (name, email, hashed_password, role))
        db.commit()
        user_id = cursor.lastrowid
        user = db.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
        token = create_token(user)
        return jsonify({
            'message': 'Registration successful',
            'token': token,
            'user': {
                'id': str(user['id']),
                'name': user['name'],
                'email': user['email'],
                'role': user['role'].capitalize()
            }
        }), 201
    except sqlite3.IntegrityError:
        return jsonify({'error': 'Email already exists'}), 409
    finally:
        db.close()


@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json(force=True, silent=True) or {}
    email    = data.get('email', '').strip()
    password = data.get('password', '')

    if not email or not password:
        return jsonify({'error': 'Email and password are required'}), 400

    hashed_password = hashlib.sha256(password.encode()).hexdigest()

    db = get_db()
    user = db.execute(
        'SELECT * FROM users WHERE email = ? AND password = ?',
        (email, hashed_password)
    ).fetchone()
    db.close()

    if not user:
        return jsonify({'error': 'Invalid email or password'}), 401

    token = create_token(user)
    return jsonify({
        'message': f'Welcome back, {user["name"]}!',
        'token': token,
        'user': {
            'id': str(user['id']),
            'name': user['name'],
            'email': user['email'],
            'role': user['role'].capitalize()
        }
    }), 200


@app.route('/api/auth/me', methods=['GET'])
@login_required
def me():
    """Returns current logged-in user info from token"""
    return jsonify({'user': request.current_user}), 200


# ==================== USER ROUTES ====================

@app.route('/api/users', methods=['GET'])
@login_required
def get_users():
    """Get all users — used for assignee dropdowns"""
    db = get_db()
    users = db.execute(
        "SELECT id, name, email, role FROM users WHERE status = 'active'"
    ).fetchall()
    db.close()
    result = [{'id': str(u['id']), 'name': u['name'], 'email': u['email'], 'role': u['role'].capitalize()} for u in users]
    return jsonify(result), 200


# ==================== BUG ROUTES ====================

@app.route('/api/bugs', methods=['GET'])
@login_required
def get_bugs():
    """List bugs — filtered by role, status, priority, search"""
    db = get_db()
    role    = request.current_user['role']
    user_id = request.current_user['user_id']

    status_filter   = request.args.get('status', '')
    priority_filter = request.args.get('priority', '')
    search_query    = request.args.get('search', '')

    query = '''
        SELECT b.*, u1.name as reporter_name, u2.name as assignee_name
        FROM bugs b
        LEFT JOIN users u1 ON b.reported_by = u1.id
        LEFT JOIN users u2 ON b.assigned_to = u2.id
        WHERE 1=1
    '''
    params = []

    if role == 'developer':
        query += ' AND b.assigned_to = ?'
        params.append(user_id)
    elif role == 'tester':
        query += ' AND b.reported_by = ?'
        params.append(user_id)

    if status_filter:
        query += ' AND b.status = ?'
        params.append(status_filter)

    if priority_filter:
        query += ' AND b.priority = ?'
        params.append(priority_filter)

    if search_query:
        query += ' AND (b.title LIKE ? OR b.description LIKE ?)'
        params.extend([f'%{search_query}%', f'%{search_query}%'])

    query += ''' ORDER BY
        CASE b.priority WHEN "Urgent" THEN 1 WHEN "High" THEN 2 WHEN "Normal" THEN 3 WHEN "Low" THEN 4 END,
        b.created_at DESC'''

    bugs = db.execute(query, params).fetchall()
    db.close()

    result = []
    for b in bugs:
        d = dict(b)
        d['id'] = str(d['id'])
        d['reported_by'] = str(d['reported_by'])
        d['assigned_to'] = str(d['assigned_to']) if d['assigned_to'] else None
        result.append(d)

    return jsonify(result), 200


@app.route('/api/bugs', methods=['POST'])
@login_required
def create_bug():
    """Report a new bug — tester or admin only"""
    role = request.current_user['role']
    if role not in ['tester', 'admin']:
        return jsonify({'error': 'Only testers and admins can report bugs'}), 403

    data = request.get_json(force=True, silent=True) or {}
    title              = data.get('title', '').strip()
    description        = data.get('description', '').strip()
    severity           = data.get('severity', 'Medium')
    priority           = data.get('priority', 'Medium')
    module             = data.get('module', 'Other')
    steps_to_reproduce = data.get('stepsToReproduce', '').strip()

    if not title or not description:
        return jsonify({'error': 'Title and description are required'}), 400

    db = get_db()
    cursor = db.execute('''
        INSERT INTO bugs (title, description, severity, priority, module, reported_by, status, steps_to_reproduce)
        VALUES (?, ?, ?, ?, ?, ?, 'Open', ?)
    ''', (title, description, severity, priority, module, request.current_user['user_id'], steps_to_reproduce))

    bug_id = cursor.lastrowid
    add_bug_history(db, bug_id, 'created', None, 'Open', request.current_user['user_id'])
    db.commit()

    bug = db.execute('SELECT * FROM bugs WHERE id = ?', (bug_id,)).fetchone()
    db.close()

    d = dict(bug)
    d['id'] = str(d['id'])
    return jsonify({'message': f'Bug #{bug_id} reported successfully', 'bug': d}), 201


@app.route('/api/bugs/<int:bug_id>', methods=['GET'])
@login_required
def get_bug(bug_id):
    """Get single bug with comments and timeline"""
    db = get_db()

    bug = db.execute('''
        SELECT b.*,
               u1.name as reporter_name, u1.email as reporter_email,
               u2.name as assignee_name, u2.email as assignee_email
        FROM bugs b
        LEFT JOIN users u1 ON b.reported_by = u1.id
        LEFT JOIN users u2 ON b.assigned_to = u2.id
        WHERE b.id = ?
    ''', (bug_id,)).fetchone()

    if not bug:
        db.close()
        return jsonify({'error': 'Bug not found'}), 404

    comments = db.execute('''
        SELECT c.*, u.name as user_name
        FROM comments c
        JOIN users u ON c.user_id = u.id
        WHERE c.bug_id = ?
        ORDER BY c.created_at ASC
    ''', (bug_id,)).fetchall()

    history = db.execute('''
        SELECT h.*, u.name as user_name
        FROM bug_history h
        JOIN users u ON h.changed_by = u.id
        WHERE h.bug_id = ?
        ORDER BY h.changed_at ASC
    ''', (bug_id,)).fetchall()

    developers = []
    if request.current_user['role'] == 'admin':
        developers = db.execute(
            "SELECT id, name FROM users WHERE role = 'developer' AND status = 'active'"
        ).fetchall()
        developers = [{'id': str(d['id']), 'name': d['name']} for d in developers]

    db.close()

    bug_dict = dict(bug)
    bug_dict['id'] = str(bug_dict['id'])
    bug_dict['reported_by'] = str(bug_dict['reported_by'])
    bug_dict['assigned_to'] = str(bug_dict['assigned_to']) if bug_dict['assigned_to'] else None

    return jsonify({
        'bug': bug_dict,
        'comments': rows_to_list(comments),
        'history': rows_to_list(history),
        'developers': developers
    }), 200


@app.route('/api/bugs/<int:bug_id>/assign', methods=['PATCH'])
@login_required
def assign_bug(bug_id):
    """Assign bug to a developer — admin only"""
    if request.current_user['role'] != 'admin':
        return jsonify({'error': 'Admin only'}), 403

    data = request.get_json()
    developer_id = data.get('developer_id')
    if not developer_id:
        return jsonify({'error': 'developer_id is required'}), 400

    db = get_db()
    current = db.execute('SELECT assigned_to, status FROM bugs WHERE id = ?', (bug_id,)).fetchone()
    if not current:
        db.close()
        return jsonify({'error': 'Bug not found'}), 404

    dev = db.execute('SELECT name FROM users WHERE id = ?', (developer_id,)).fetchone()
    if not dev:
        db.close()
        return jsonify({'error': 'Developer not found'}), 404

    db.execute('''
        UPDATE bugs
        SET assigned_to = ?, status = 'Assigned', updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    ''', (developer_id, bug_id))

    add_bug_history(db, bug_id, 'assigned',
                    str(current['assigned_to']) if current['assigned_to'] else 'Unassigned',
                    dev['name'], request.current_user['user_id'])
    add_bug_history(db, bug_id, 'status', current['status'], 'Assigned', request.current_user['user_id'])

    db.commit()
    db.close()

    return jsonify({'message': 'Bug assigned successfully'}), 200


@app.route('/api/bugs/<int:bug_id>/status', methods=['PATCH'])
@login_required
def update_status(bug_id):
    """Update bug status"""
    data = request.get_json()
    new_status = data.get('status', '').strip()

    valid_statuses = ['Open', 'Assigned', 'In Progress', 'Fixed', 'Closed', 'Reopen']
    if new_status not in valid_statuses:
        return jsonify({'error': f'Invalid status. Must be one of: {", ".join(valid_statuses)}'}), 400

    db = get_db()
    current = db.execute('SELECT status, reopen_count FROM bugs WHERE id = ?', (bug_id,)).fetchone()
    if not current:
        db.close()
        return jsonify({'error': 'Bug not found'}), 404

    old_status = current['status']
    reopen_increment = 0

    if old_status in ['Fixed', 'Closed'] and new_status == 'Reopen':
        new_status = 'Assigned'
        reopen_increment = 1

    db.execute('''
        UPDATE bugs
        SET status = ?, reopen_count = reopen_count + ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    ''', (new_status, reopen_increment, bug_id))

    add_bug_history(db, bug_id, 'status', old_status, new_status, request.current_user['user_id'])
    db.commit()
    db.close()

    return jsonify({'message': f'Status updated to {new_status}'}), 200


# ==================== COMMENT ROUTES ====================

@app.route('/api/bugs/<int:bug_id>/comments', methods=['POST'])
@login_required
def add_comment(bug_id):
    """Add a comment to a bug"""
    data = request.get_json(force=True, silent=True) or {}
    text = data.get('text', '').strip()

    if not text:
        return jsonify({'error': 'Comment text is required'}), 400

    db = get_db()
    cursor = db.execute('''
        INSERT INTO comments (bug_id, user_id, comment)
        VALUES (?, ?, ?)
    ''', (bug_id, request.current_user['user_id'], text))

    db.execute('UPDATE bugs SET updated_at = CURRENT_TIMESTAMP WHERE id = ?', (bug_id,))
    db.commit()

    comment = db.execute('''
        SELECT c.*, u.name as user_name
        FROM comments c JOIN users u ON c.user_id = u.id
        WHERE c.id = ?
    ''', (cursor.lastrowid,)).fetchone()
    db.close()

    return jsonify({'message': 'Comment added', 'comment': row_to_dict(comment)}), 201


# ==================== DASHBOARD ROUTE ====================

@app.route('/api/dashboard', methods=['GET'])
@login_required
def dashboard():
    """Role-based dashboard stats and recent bugs"""
    db = get_db()
    role    = request.current_user['role']
    user_id = request.current_user['user_id']

    if role == 'admin':
        stats = {
            'total':       db.execute('SELECT COUNT(*) FROM bugs').fetchone()[0],
            'open':        db.execute("SELECT COUNT(*) FROM bugs WHERE status='Open'").fetchone()[0],
            'inProgress':  db.execute("SELECT COUNT(*) FROM bugs WHERE status='In Progress'").fetchone()[0],
            'closed':      db.execute("SELECT COUNT(*) FROM bugs WHERE status='Closed'").fetchone()[0],
        }
        recent_bugs = db.execute('''
            SELECT b.*, u1.name as reporter_name, u2.name as assignee_name
            FROM bugs b
            LEFT JOIN users u1 ON b.reported_by = u1.id
            LEFT JOIN users u2 ON b.assigned_to = u2.id
            ORDER BY b.created_at DESC LIMIT 5
        ''').fetchall()

    elif role == 'developer':
        stats = {
            'total': db.execute('SELECT COUNT(*) FROM bugs WHERE assigned_to=?', (user_id,)).fetchone()[0],
            'open':  db.execute("SELECT COUNT(*) FROM bugs WHERE assigned_to=? AND status IN ('Assigned','In Progress')", (user_id,)).fetchone()[0],
            'fixed': db.execute("SELECT COUNT(*) FROM bugs WHERE assigned_to=? AND status IN ('Fixed','Closed')", (user_id,)).fetchone()[0],
        }
        recent_bugs = db.execute('''
            SELECT b.*, u.name as reporter_name
            FROM bugs b
            LEFT JOIN users u ON b.reported_by = u.id
            WHERE b.assigned_to = ?
            ORDER BY b.created_at DESC LIMIT 5
        ''', (user_id,)).fetchall()

    else:  # tester
        stats = {
            'reported':      db.execute('SELECT COUNT(*) FROM bugs WHERE reported_by=?', (user_id,)).fetchone()[0],
            'pendingRetest': db.execute("SELECT COUNT(*) FROM bugs WHERE reported_by=? AND status='Fixed'", (user_id,)).fetchone()[0],
            'closed':        db.execute("SELECT COUNT(*) FROM bugs WHERE reported_by=? AND status='Closed'", (user_id,)).fetchone()[0],
        }
        recent_bugs = db.execute('''
            SELECT b.*, u.name as assignee_name
            FROM bugs b
            LEFT JOIN users u ON b.assigned_to = u.id
            WHERE b.reported_by = ?
            ORDER BY b.created_at DESC LIMIT 5
        ''', (user_id,)).fetchall()

    db.close()

    bugs_list = []
    for b in recent_bugs:
        d = dict(b)
        d['id'] = str(d['id'])
        d['reported_by'] = str(d['reported_by'])
        d['assigned_to'] = str(d['assigned_to']) if d['assigned_to'] else None
        bugs_list.append(d)

    return jsonify({'stats': stats, 'recentBugs': bugs_list}), 200


# ==================== RUN ====================
if __name__ == '__main__':
    app.run(debug=True, port=5000)