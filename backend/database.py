import sqlite3
import hashlib

def init_db():
    conn = sqlite3.connect('database.db')
    cursor = conn.cursor()

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('admin', 'developer', 'tester')),
        status TEXT DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    ''')

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS bugs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        severity TEXT NOT NULL CHECK(severity IN ('Critical', 'High', 'Medium', 'Low')),
        priority TEXT NOT NULL CHECK(priority IN ('Urgent', 'High', 'Normal', 'Low')),
        status TEXT NOT NULL DEFAULT 'Open',
        module TEXT,
        steps_to_reproduce TEXT,
        reported_by INTEGER NOT NULL,
        assigned_to INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        reopen_count INTEGER DEFAULT 0,
        FOREIGN KEY (reported_by) REFERENCES users (id),
        FOREIGN KEY (assigned_to) REFERENCES users (id)
    )
    ''')

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        bug_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        comment TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (bug_id) REFERENCES bugs (id),
        FOREIGN KEY (user_id) REFERENCES users (id)
    )
    ''')

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS bug_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        bug_id INTEGER NOT NULL,
        field_changed TEXT NOT NULL,
        old_value TEXT,
        new_value TEXT,
        changed_by INTEGER NOT NULL,
        changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (bug_id) REFERENCES bugs (id),
        FOREIGN KEY (changed_by) REFERENCES users (id)
    )
    ''')

    # If database.db already exists and bugs table lacks steps_to_reproduce, add it
    try:
        cursor.execute('ALTER TABLE bugs ADD COLUMN steps_to_reproduce TEXT')
        print("✅ Added steps_to_reproduce column to existing bugs table")
    except sqlite3.OperationalError:
        pass  # Column already exists, that's fine

    cursor.execute("SELECT COUNT(*) FROM users")
    if cursor.fetchone()[0] == 0:
        hashed_pw = hashlib.sha256('password123'.encode()).hexdigest()
        sample_users = [
            ('Admin User',      'admin@bugtracker.com',   hashed_pw, 'admin'),
            ('John Developer',  'dev1@bugtracker.com',    hashed_pw, 'developer'),
            ('Sarah Developer', 'dev2@bugtracker.com',    hashed_pw, 'developer'),
            ('Mike Tester',     'tester1@bugtracker.com', hashed_pw, 'tester'),
            ('Alice Tester',    'tester2@bugtracker.com', hashed_pw, 'tester'),
        ]
        cursor.executemany('''
            INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)
        ''', sample_users)
        print("✅ Sample users created!")
        print("   admin@bugtracker.com / password123")
        print("   dev1@bugtracker.com  / password123")
        print("   tester1@bugtracker.com / password123")

    conn.commit()
    conn.close()
    print("✅ Database ready!")

if __name__ == '__main__':
    init_db()