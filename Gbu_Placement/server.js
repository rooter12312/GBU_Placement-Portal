import express from 'express';
import mysql from 'mysql2/promise';
import cors from 'cors';
import dotenv from 'dotenv';
import bcryptjs from 'bcryptjs';
import expressSession from 'express-session';
import cookieParser from 'cookie-parser';

dotenv.config();

const app = express();

const origins = [
  'http://localhost:5173',
  'http://localhost:8080',
  'http://127.0.0.1:8080',
  'http://127.0.0.1:8081'
];

app.use(cors({
  origin: origins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-key']
}));

app.use(express.json({ limit: '1mb', strict: true }));
app.use(cookieParser());
app.use(expressSession({
  secret: 'dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 86400000, sameSite: 'lax' },
  name: 'sid',
  rolling: true
}));

// Simple request logger for debugging
app.use((req, res, next) => {
  if (req.path && req.path.startsWith('/api')) {
    const body = req.body ? JSON.stringify(req.body) : '{}';
    console.log(`[API] ${req.method} ${req.path} - body:`, body.substring(0, 1000));
  }
  next();
});

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '1234',
  database: 'Gbu_Placement',
  connectionLimit: 10
});

async function testDb() {
  try {
    const conn = await pool.getConnection();
    console.log('DB OK');
    conn.release();
    return true;
  } catch (e) {
    console.error('DB FAIL:', e.message);
    return false;
  }
}

async function initDb() {
  try {
    const conn = await pool.getConnection();
    
    // Disable foreign key checks temporarily to allow drops
    await conn.query('SET FOREIGN_KEY_CHECKS=0');
    
    // Drop tables in reverse order of dependencies to avoid FK constraints
    try {
      await conn.query('DROP TABLE IF EXISTS jobs');
    } catch (e) {
      console.log('Drop jobs table:', e.message);
    }
    
    try {
      await conn.query('DROP TABLE IF EXISTS admin_notifications');
    } catch (e) {
      console.log('Drop admin notifications table:', e.message);
    }
    
    try {
      await conn.query('DROP TABLE IF EXISTS Gbu_Placement');
    } catch (e) {
      console.log('Drop students table:', e.message);
    }
    
    try {
      await conn.query('DROP TABLE IF EXISTS companies');
    } catch (e) {
      console.log('Drop companies table:', e.message);
    }
    
    try {
      await conn.query('DROP TABLE IF EXISTS admins');
    } catch (e) {
      console.log('Drop admins table:', e.message);
    }
    
    // Create students table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS Gbu_Placement (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100),
        father_name VARCHAR(100),
        roll_no VARCHAR(50),
        dob DATE,
        email VARCHAR(100) UNIQUE,
        phone VARCHAR(15),
        address VARCHAR(255),
        course VARCHAR(100),
        year VARCHAR(50),
        password_hash VARCHAR(255),
        is_admin TINYINT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Create companies table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS companies (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255),
        contact_person VARCHAR(255),
        phone VARCHAR(20),
        email VARCHAR(255) UNIQUE,
        required_course VARCHAR(100),
        min_year VARCHAR(50),
        password_hash VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Create admins table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100),
        email VARCHAR(100) UNIQUE,
        password_hash VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Create jobs table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS jobs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        company_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        location VARCHAR(255),
        salary VARCHAR(100),
        requirements TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
      )
    `);
    
    // Create admin notifications table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS admin_notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        type VARCHAR(100),
        reference_id INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Create company_registrations table (for pending approvals)
    // Drop and recreate to ensure correct schema
    await conn.query(`DROP TABLE IF EXISTS company_registrations`);
    
    await conn.query(`
      CREATE TABLE IF NOT EXISTS company_registrations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        company_name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        contact_person VARCHAR(255),
        phone VARCHAR(20),
        password_hash VARCHAR(255) NOT NULL,
        gst_cin_number VARCHAR(100) NOT NULL,
        hr_contact_name VARCHAR(255),
        hr_contact_email VARCHAR(255),
        hr_contact_phone VARCHAR(20),
        registration_certificate_url LONGTEXT,
        status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
        rejection_reason TEXT,
        admin_notes TEXT,
        reviewed_by INT,
        reviewed_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (reviewed_by) REFERENCES admins(id)
      )
    `);

    // Create company_documents table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS company_documents (
        id INT AUTO_INCREMENT PRIMARY KEY,
        registration_id INT NOT NULL,
        document_type VARCHAR(100),
        document_name VARCHAR(255),
        document_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (registration_id) REFERENCES company_registrations(id) ON DELETE CASCADE
      )
    `);

    // Add new columns to companies table if not exists
    try {
      await conn.query(`
        ALTER TABLE companies ADD COLUMN registration_id INT UNIQUE,
        ADD COLUMN gst_cin_number VARCHAR(100),
        ADD COLUMN hr_contact_name VARCHAR(255),
        ADD COLUMN hr_contact_email VARCHAR(255),
        ADD COLUMN hr_contact_phone VARCHAR(20),
        ADD COLUMN status ENUM('active', 'inactive') DEFAULT 'active',
        ADD COLUMN approved_at TIMESTAMP NULL,
        ADD FOREIGN KEY (registration_id) REFERENCES company_registrations(id)
      `);
    } catch (e) {
      console.log('Companies table columns already exist or error:', e.message);
    }
    
    // Re-enable foreign key checks
    await conn.query('SET FOREIGN_KEY_CHECKS=1');
    
    console.log('Tables OK');
    conn.release();
  } catch (e) {
    console.error('Table initialization error:', e.message);
    console.error('Stack:', e.stack);
    // Don't exit; let app start anyway
  }
}

// POST /api/login - Login for all user types (student/company/admin)
app.post('/api/login', async (req, res) => {
  const startTime = Date.now();
  console.log('\n' + '='.repeat(60));
  console.log('[LOGIN ATTEMPT] Started at', new Date().toISOString());
  
  try {
    // Log incoming request
    console.log('[LOGIN] Request received');
    console.log('[LOGIN] Headers:', req.headers);
    console.log('[LOGIN] Method:', req.method);
    console.log('[LOGIN] URL:', req.url);
    
    // Log incoming body for debugging
    const body = req.body || {};
    console.log('[LOGIN] Full request body:', JSON.stringify(body));

    const { email, password, userType } = body;
    console.log('[LOGIN] Extracted fields - email:', email, ', userType:', userType, ', passwordLength:', password ? password.length : 0);

    // Basic validation
    if (!email || !password) {
      console.warn('[LOGIN] ❌ VALIDATION FAILED: Missing credentials');
      console.log('[LOGIN] email exists:', !!email, ', password exists:', !!password);
      return res.status(400).json({ success: false, message: 'Missing email or password' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.warn('[LOGIN] ❌ Invalid email format:', email);
      return res.status(400).json({ success: false, message: 'Invalid email format' });
    }

    if (!userType) {
      console.warn('[LOGIN] ❌ Missing userType');
      return res.status(400).json({ success: false, message: 'Missing user type' });
    }

    // Determine table based on userType
    let sql;
    let tableName;
    if (userType === 'company') {
      sql = 'SELECT id, name as username, email, password_hash FROM companies WHERE email = ?';
      tableName = 'companies';
    } else if (userType === 'admin') {
      sql = 'SELECT id, username, email, password_hash FROM admins WHERE email = ?';
      tableName = 'admins';
    } else if (userType === 'student') {
      sql = 'SELECT id, username, email, password_hash FROM Gbu_Placement WHERE email = ?';
      tableName = 'Gbu_Placement';
    } else {
      console.warn('[LOGIN] ❌ Invalid userType:', userType);
      return res.status(400).json({ success: false, message: 'Invalid user type' });
    }

    console.log('[LOGIN] ✅ Validation passed. Querying', tableName, 'table for email:', email);

    // Query user from database
    console.log('[LOGIN] Executing SQL:', sql, 'with params:', [email]);
    let rows = [];
    try {
      const queryResult = await pool.execute(sql, [email]);
      rows = queryResult[0] || [];
      console.log('[LOGIN] ✅ Query executed successfully. Rows found:', rows.length);
    } catch (queryErr) {
      console.error('[LOGIN] ❌ Database query FAILED');
      console.error('[LOGIN] Error type:', queryErr.constructor.name);
      console.error('[LOGIN] Error message:', queryErr && queryErr.message ? queryErr.message : String(queryErr));
      console.error('[LOGIN] Error code:', queryErr && queryErr.code);
      console.error('[LOGIN] Full error:', queryErr);
      return res.status(500).json({ 
        success: false, 
        message: 'Database connection error. Please try again later.',
        debug: process.env.NODE_ENV === 'development' ? queryErr.message : undefined
      });
    }

    if (!rows || !rows.length) {
      console.warn('[LOGIN] ❌ User not found with email:', email, 'in table:', tableName);
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const user = rows[0];
    console.log('[LOGIN] ✅ User found:', { 
      id: user.id, 
      email: user.email, 
      username: user.username,
      hasPasswordHash: !!user.password_hash,
      passwordHashLength: user.password_hash ? user.password_hash.length : 0
    });

    // Validate password hash exists
    if (!user.password_hash || typeof user.password_hash !== 'string') {
      console.warn('[LOGIN] ❌ Invalid password hash:', { 
        exists: !!user.password_hash, 
        type: typeof user.password_hash,
        value: user.password_hash ? user.password_hash.substring(0, 20) + '...' : null
      });
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Compare password with hash
    console.log('[LOGIN] Comparing password with stored hash...');
    let match = false;
    try {
      console.log('[LOGIN] bcryptjs.compare input - password length:', password.length, ', hash length:', user.password_hash.length);
      match = await bcryptjs.compare(password, user.password_hash);
      console.log('[LOGIN] ✅ bcryptjs.compare completed. Match result:', match);
    } catch (compareErr) {
      console.error('[LOGIN] ❌ bcryptjs.compare FAILED');
      console.error('[LOGIN] Error type:', compareErr.constructor.name);
      console.error('[LOGIN] Error message:', compareErr && compareErr.message ? compareErr.message : String(compareErr));
      console.error('[LOGIN] Full error:', compareErr);
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email or password',
        debug: process.env.NODE_ENV === 'development' ? compareErr.message : undefined
      });
    }

    if (!match) {
      console.warn('[LOGIN] ❌ Password mismatch. Provided password hash does not match stored hash.');
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Create session
    console.log('[LOGIN] ✅ Password verified. Creating session...');
    req.session.userId = user.id;
    req.session.email = user.email;
    req.session.username = user.username;
    req.session.userType = userType;

    console.log('[LOGIN] ✅ Session created:', { userId: user.id, email: user.email, userType });
    console.log('[LOGIN] ✅ LOGIN SUCCESSFUL in', (Date.now() - startTime), 'ms');
    console.log('='.repeat(60) + '\n');
    
    return res.json({
      success: true,
      message: 'Login successful',
      user: { id: user.id, email: user.email, username: user.username, userType }
    });
    
  } catch (e) {
    console.error('\n[LOGIN] ❌ OUTER CATCH - UNEXPECTED ERROR');
    console.error('[LOGIN] Error type:', e.constructor.name);
    console.error('[LOGIN] Error message:', e && e.message ? e.message : String(e));
    console.error('[LOGIN] Error code:', e && e.code);
    console.error('[LOGIN] Stack trace:', e && e.stack ? e.stack : 'No stack trace');
    console.error('[LOGIN] Full error object:', e);
    console.error('[LOGIN] Time elapsed:', (Date.now() - startTime), 'ms');
    console.error('='.repeat(60) + '\n');
    
    const safeMessage = process.env.NODE_ENV === 'development' 
      ? 'Server error: ' + (e && e.message ? e.message : String(e)) 
      : 'Server error, please try again later';
      
    return res.status(500).json({ 
      success: false, 
      message: safeMessage,
      ...(process.env.NODE_ENV === 'development' ? { 
        error: e && e.message, 
        errorType: e.constructor.name,
        stack: e && e.stack
      } : {})
    });
  }
});

// ==================== FORGOT PASSWORD ====================
// POST /api/forgot-password - Check if email exists in any account
app.post('/api/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: 'Invalid email format' });
    }

    // Check in students table
    const [studentRows] = await pool.execute('SELECT id FROM Gbu_Placement WHERE email = ?', [email]);
    if (studentRows && studentRows.length > 0) {
      return res.json({ success: true, userType: 'student', message: 'Email found in student accounts' });
    }

    // Check in companies table
    const [companyRows] = await pool.execute('SELECT id FROM companies WHERE email = ?', [email]);
    if (companyRows && companyRows.length > 0) {
      return res.json({ success: true, userType: 'company', message: 'Email found in company accounts' });
    }

    // Check in admins table
    const [adminRows] = await pool.execute('SELECT id FROM admins WHERE email = ?', [email]);
    if (adminRows && adminRows.length > 0) {
      return res.json({ success: true, userType: 'admin', message: 'Email found in admin accounts' });
    }

    return res.status(404).json({ success: false, message: 'Email not found in any account' });
  } catch (e) {
    console.error('Forgot password error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/reset-password - Reset password for any user type
app.post('/api/reset-password', async (req, res) => {
  try {
    const { email, newPassword, userType } = req.body;

    if (!email || !newPassword || !userType) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: 'Invalid email format' });
    }

    // Hash new password
    const passwordHash = await bcryptjs.hash(newPassword, 10);

    // Determine table based on userType
    let sql;
    let tableName;
    if (userType === 'student') {
      sql = 'UPDATE Gbu_Placement SET password_hash = ? WHERE email = ?';
      tableName = 'Gbu_Placement';
    } else if (userType === 'company') {
      sql = 'UPDATE companies SET password_hash = ? WHERE email = ?';
      tableName = 'companies';
    } else if (userType === 'admin') {
      sql = 'UPDATE admins SET password_hash = ? WHERE email = ?';
      tableName = 'admins';
    } else {
      return res.status(400).json({ success: false, message: 'Invalid user type' });
    }

    const [result] = await pool.execute(sql, [passwordHash, email]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    console.log('Password reset successful for', email, 'in', tableName);
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (e) {
    console.error('Reset password error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ==================== STUDENT REGISTRATION ====================
// POST /api/register - Student Registration
app.post('/api/register', async (req, res) => {
  const startTime = Date.now();
  let conn = null;
  
  console.log('\n' + '='.repeat(70));
  console.log('[STUDENT REGISTER] Started at', new Date().toISOString());
  
  try {
    console.log('[STUDENT REGISTER] Request body:', JSON.stringify(req.body));
    const { username, fatherName, rollNo, dob, email, phone, address, course, year, password, confirmPassword } = req.body;

    // Validation
    console.log('[STUDENT REGISTER] Starting validation...');
    
    if (!username || !email || !password) {
      console.warn('[STUDENT REGISTER] ❌ Missing required fields');
      return res.status(400).json({ success: false, message: 'Username, email, and password are required' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.warn('[STUDENT REGISTER] ❌ Invalid email format:', email);
      return res.status(400).json({ success: false, message: 'Invalid email format' });
    }

    if (password.length < 6) {
      console.warn('[STUDENT REGISTER] ❌ Password too short');
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    if (confirmPassword && password !== confirmPassword) {
      console.warn('[STUDENT REGISTER] ❌ Passwords do not match');
      return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }

    console.log('[STUDENT REGISTER] ✅ Validation passed');

    // Database operations
    conn = await pool.getConnection();
    
    // Hash password
    console.log('[STUDENT REGISTER] Hashing password...');
    const hash = await bcryptjs.hash(password, 10);
    console.log('[STUDENT REGISTER] ✅ Password hashed');

    // Check if email exists
    console.log('[STUDENT REGISTER] Checking if email exists:', email);
    const [existingUser] = await conn.execute(
      'SELECT id FROM Gbu_Placement WHERE email = ?',
      [email]
    );
    
    if (existingUser && existingUser.length > 0) {
      console.warn('[STUDENT REGISTER] ❌ Email already registered');
      conn.release();
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    // Insert student
    console.log('[STUDENT REGISTER] Inserting student record...');
    const [result] = await conn.execute(
      'INSERT INTO Gbu_Placement (username, father_name, roll_no, dob, email, phone, address, course, year, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [username, fatherName || null, rollNo || null, dob || null, email, phone || null, address || null, course || null, year || null, hash]
    );

    console.log('[STUDENT REGISTER] ✅ Student registered with ID:', result.insertId);
    conn.release();
    console.log('[STUDENT REGISTER] ✅ SUCCESS in', (Date.now() - startTime), 'ms');
    console.log('='.repeat(70) + '\n');

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      userId: result.insertId,
      user: { id: result.insertId, username, email }
    });
    
  } catch (e) {
    if (conn) {
      try { conn.release(); } catch (releaseErr) {
        console.error('[STUDENT REGISTER] Error releasing connection:', releaseErr.message);
      }
    }

    console.error('[STUDENT REGISTER] ❌ ERROR:', e && e.message ? e.message : String(e));
    console.error('[STUDENT REGISTER] Stack:', e && e.stack ? e.stack.split('\n').slice(0, 3).join('\n') : 'N/A');
    console.error('='.repeat(70) + '\n');

    if (e && e.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    res.status(500).json({
      success: false,
      message: 'Registration failed',
      ...(process.env.NODE_ENV === 'development' && { error: e && e.message })
    });
  }
});

// ==================== COMPANY REGISTRATION ====================
// POST /api/company/register - Company Registration (Now goes to approval system)
app.post('/api/company/register', async (req, res) => {
  const startTime = Date.now();
  let conn = null;

  console.log('\n' + '='.repeat(70));
  console.log('[COMPANY REGISTER REQUEST] Started at', new Date().toISOString());

  try {
    const {
      company_name,
      email,
      contact_person,
      phone,
      password,
      confirmPassword,
      gst_cin_number,
      hr_contact_name,
      hr_contact_email,
      hr_contact_phone,
      registration_certificate_url
    } = req.body;

    // Validation
    console.log('[COMPANY REGISTER] Validating input...');
    console.log('[COMPANY REGISTER] Received fields:');
    console.log(`  - company_name: "${company_name}" (type: ${typeof company_name}, truthy: ${!!company_name})`);
    console.log(`  - email: "${email}" (type: ${typeof email}, truthy: ${!!email})`);
    console.log(`  - password: "${password}" (type: ${typeof password}, truthy: ${!!password})`);
    console.log(`  - gst_cin_number: "${gst_cin_number}" (type: ${typeof gst_cin_number}, truthy: ${!!gst_cin_number})`);
    
    if (!company_name || !email || !password || !gst_cin_number) {
      console.warn('[COMPANY REGISTER] ❌ Missing required fields');
      console.warn('  Failing field:');
      if (!company_name) console.warn('    - company_name is missing');
      if (!email) console.warn('    - email is missing');
      if (!password) console.warn('    - password is missing');
      if (!gst_cin_number) console.warn('    - gst_cin_number is missing');
      return res.status(400).json({ 
        success: false, 
        message: 'Company name, email, password, and GST/CIN number are required' 
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.warn('[COMPANY REGISTER] ❌ Invalid email format');
      return res.status(400).json({ success: false, message: 'Invalid email format' });
    }

    if (password.length < 6) {
      console.warn('[COMPANY REGISTER] ❌ Password too short');
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    if (confirmPassword && password !== confirmPassword) {
      console.warn('[COMPANY REGISTER] ❌ Passwords do not match');
      return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }

    if (!registration_certificate_url) {
      console.warn('[COMPANY REGISTER] ❌ Registration certificate required');
      return res.status(400).json({ success: false, message: 'Registration certificate is required' });
    }

    console.log('[COMPANY REGISTER] ✅ Validation passed');

    // Database operations
    conn = await pool.getConnection();

    // Check if email already exists in either table
    console.log('[COMPANY REGISTER] Checking if email exists:', email);
    const [existingRegistration] = await conn.execute(
      'SELECT id FROM company_registrations WHERE email = ?',
      [email]
    );

    const [existingCompany] = await conn.execute(
      'SELECT id FROM companies WHERE email = ?',
      [email]
    );

    if (existingRegistration.length > 0 || existingCompany.length > 0) {
      console.warn('[COMPANY REGISTER] ❌ Email already registered');
      conn.release();
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    // Hash password
    console.log('[COMPANY REGISTER] Hashing password...');
    const hash = await bcryptjs.hash(password, 10);

    // Insert registration request (pending approval)
    console.log('[COMPANY REGISTER] Inserting registration request...');
    const [result] = await conn.execute(
      `INSERT INTO company_registrations 
       (company_name, email, contact_person, phone, password_hash, gst_cin_number, 
        hr_contact_name, hr_contact_email, hr_contact_phone, registration_certificate_url, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [company_name, email, contact_person, phone, hash, gst_cin_number, 
       hr_contact_name, hr_contact_email, hr_contact_phone, registration_certificate_url]
    );

    const registrationId = result.insertId;
    console.log('[COMPANY REGISTER] ✅ Registration request created with ID:', registrationId);

    // Create notification for admin
    await conn.execute(
      `INSERT INTO admin_notifications (title, message, type, reference_id) 
       VALUES (?, ?, 'company_registration', ?)`,
      [`New Company Registration: ${company_name}`, 
       `Company ${company_name} (${email}) has submitted registration. Please review documents.`,
       registrationId]
    );

    conn.release();
    console.log('[COMPANY REGISTER] ✅ SUCCESS in', (Date.now() - startTime), 'ms');
    console.log('='.repeat(70) + '\n');

    res.status(201).json({
      success: true,
      message: 'Registration submitted successfully. Awaiting admin approval.',
      registrationId,
      status: 'pending'
    });

  } catch (e) {
    if (conn) {
      try { conn.release(); } catch (releaseErr) {
        console.error('[COMPANY REGISTER] Error releasing connection:', releaseErr.message);
      }
    }
    console.error('[COMPANY REGISTER] ❌ Error:', e.message);
    console.error('Stack:', e.stack);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
});

// ==================== ADMIN REGISTRATION ====================
// POST /api/admin/register - Admin Registration
app.post('/api/admin/register', async (req, res) => {
  const startTime = Date.now();
  let conn = null;
  
  console.log('\n' + '='.repeat(70));
  console.log('[ADMIN REGISTER] Started at', new Date().toISOString());
  
  try {
    console.log('[ADMIN REGISTER] Request body:', JSON.stringify(req.body));
    const { username, email, password, confirmPassword, adminKey } = req.body;

    // Validation
    console.log('[ADMIN REGISTER] Starting validation...');
    
    if (!username || !email || !password || !adminKey) {
      console.warn('[ADMIN REGISTER] ❌ Missing required fields');
      return res.status(400).json({ success: false, message: 'Username, email, password, and admin key are required' });
    }

    // Validate admin key
    const ADMIN_KEY = process.env.ADMIN_KEY || 'devkey123';
    if (adminKey !== ADMIN_KEY) {
      console.warn('[ADMIN REGISTER] ❌ Invalid admin key');
      return res.status(403).json({ success: false, message: 'Invalid admin registration key' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.warn('[ADMIN REGISTER] ❌ Invalid email format');
      return res.status(400).json({ success: false, message: 'Invalid email format' });
    }

    if (password.length < 6) {
      console.warn('[ADMIN REGISTER] ❌ Password too short');
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    if (confirmPassword && password !== confirmPassword) {
      console.warn('[ADMIN REGISTER] ❌ Passwords do not match');
      return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }

    console.log('[ADMIN REGISTER] ✅ Validation passed');

    // Database operations
    conn = await pool.getConnection();
    
    console.log('[ADMIN REGISTER] Hashing password...');
    const hash = await bcryptjs.hash(password, 10);

    // Check if email exists
    console.log('[ADMIN REGISTER] Checking if email exists:', email);
    const [existingAdmin] = await conn.execute(
      'SELECT id FROM admins WHERE email = ?',
      [email]
    );
    
    if (existingAdmin && existingAdmin.length > 0) {
      console.warn('[ADMIN REGISTER] ❌ Email already registered');
      conn.release();
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    // Insert admin
    console.log('[ADMIN REGISTER] Inserting admin record...');
    const [result] = await conn.execute(
      'INSERT INTO admins (username, email, password_hash) VALUES (?, ?, ?)',
      [username, email, hash]
    );

    console.log('[ADMIN REGISTER] ✅ Admin registered with ID:', result.insertId);
    conn.release();
    console.log('[ADMIN REGISTER] ✅ SUCCESS in', (Date.now() - startTime), 'ms');
    console.log('='.repeat(70) + '\n');

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      id: result.insertId,
      admin: { id: result.insertId, username, email }
    });
    
  } catch (e) {
    if (conn) {
      try { conn.release(); } catch (releaseErr) {
        console.error('[ADMIN REGISTER] Error releasing connection:', releaseErr.message);
      }
    }

    console.error('[ADMIN REGISTER] ❌ ERROR:', e && e.message ? e.message : String(e));
    console.error('[ADMIN REGISTER] Stack:', e && e.stack ? e.stack.split('\n').slice(0, 3).join('\n') : 'N/A');
    console.error('='.repeat(70) + '\n');

    if (e && e.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    res.status(500).json({
      success: false,
      message: 'Registration failed',
      ...(process.env.NODE_ENV === 'development' && { error: e && e.message })
    });
  }
});

// ==================== OTHER ENDPOINTS ====================

// Company posts a job
app.post('/api/company/jobs', async (req, res) => {
  try {
    const { companyId, title, description, location, salary, requirements } = req.body;
    if (!companyId || !title) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const [result] = await pool.execute(
      'INSERT INTO jobs (company_id, title, description, location, salary, requirements) VALUES (?, ?, ?, ?, ?, ?)',
      [companyId, title, description || '', location || '', salary || '', requirements || '']
    );

    res.json({ success: true, id: result.insertId });
  } catch (e) {
    console.error('Create job error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get jobs for a company
app.get('/api/company/:companyId/jobs', async (req, res, next) => {
  console.log('[company jobs] Request received:', { companyId: req.params.companyId });
  try {
    const { companyId } = req.params;
    console.log(`[company jobs] Extracted company ID: ${companyId}`);
    console.log(`[company jobs] About to execute query...`);
    const [rows] = await pool.execute('SELECT * FROM jobs WHERE company_id = ? ORDER BY created_at DESC', [companyId]);
    console.log(`[company jobs] Query executed, found ${rows ? rows.length : 0} jobs`);
    res.json({ success: true, jobs: rows || [] });
  } catch (e) {
    const errorMessage = e instanceof Error ? e.message : String(e);
    console.error('[company jobs] ERROR CAUGHT:', errorMessage);
    console.error('[company jobs] Stack:', e instanceof Error ? e.stack : 'no stack');
    res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: errorMessage,
      details: process.env.NODE_ENV === 'development' ? e.stack : undefined
    });
  }
});

// GET /api/company/:companyId/applicants - Get all applicants for a company's jobs
app.get('/api/company/:companyId/applicants', async (req, res) => {
  try {
    const { companyId } = req.params;
    const [applicants] = await pool.execute(`
      SELECT a.id, a.student_id, a.job_id, a.status, a.applied_at,
             s.username as student_name, s.email as student_email,
             j.title as job_title
      FROM applications a
      LEFT JOIN Gbu_Placement s ON a.student_id = s.id
      LEFT JOIN jobs j ON a.job_id = j.id
      WHERE j.company_id = ?
      ORDER BY a.applied_at DESC
    `, [companyId]);
    res.json({ success: true, applicants: applicants || [] });
  } catch (e) {
    console.error('Get applicants error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/company/:companyId - Get company info
app.get('/api/company/:companyId', async (req, res) => {
  try {
    const { companyId } = req.params;
    const [rows] = await pool.execute('SELECT id, name, email, phone, contact_person FROM companies WHERE id = ?', [companyId]);
    if (!rows || rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }
    res.json({ success: true, company: rows[0] });
  } catch (e) {
    console.error('Get company error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Public: get all jobs
app.get('/api/jobs', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT j.*, c.name as company_name FROM jobs j LEFT JOIN companies c ON j.company_id = c.id ORDER BY created_at DESC');
    res.json({ success: true, jobs: rows });
  } catch (e) {
    console.error('Get jobs error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/apply - Student applies for a job
app.post('/api/apply', async (req, res) => {
  try {
    const { studentId, jobId } = req.body;

    if (!studentId || !jobId) {
      return res.status(400).json({ success: false, message: 'Missing studentId or jobId' });
    }

    // Create applications table if it doesn't exist
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS applications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id INT NOT NULL,
        job_id INT NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES Gbu_Placement(id),
        FOREIGN KEY (job_id) REFERENCES jobs(id),
        UNIQUE KEY unique_application (student_id, job_id)
      )
    `);

    // Check if already applied
    const [existing] = await pool.execute(
      'SELECT id FROM applications WHERE student_id = ? AND job_id = ?',
      [studentId, jobId]
    );

    if (existing && existing.length > 0) {
      return res.status(409).json({ success: false, message: 'You have already applied for this job' });
    }

    // Insert application
    await pool.execute(
      'INSERT INTO applications (student_id, job_id) VALUES (?, ?)',
      [studentId, jobId]
    );

    res.json({ success: true, message: 'Application submitted successfully!' });
  } catch (e) {
    console.error('Apply job error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Simple health endpoint for readiness checks
app.get('/api/health', (req, res) => {
  res.json({ success: true, uptime: process.uptime(), timestamp: Date.now() });
});

// Delete a job (admin or company) - simple implementation
app.delete('/api/jobs/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.execute('DELETE FROM jobs WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (e) {
    console.error('Delete job error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Admin: get lists of students and companies
app.get('/api/admin/students', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT id, username, email, roll_no, phone, course, is_admin, created_at FROM Gbu_Placement ORDER BY id DESC');
    res.json({ success: true, students: rows });
  } catch (e) {
    console.error('Get students error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/companies', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT id, name, email FROM companies ORDER BY id DESC');
    res.json({ success: true, companies: rows });
  } catch (e) {
    console.error('Get companies error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/applications', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT a.id, a.student_id, a.job_id, a.status, a.applied_at,
             s.username as student_name, s.email as student_email,
             j.title as job_title, c.name as company_name, j.location, j.salary
      FROM applications a
      LEFT JOIN Gbu_Placement s ON a.student_id = s.id
      LEFT JOIN jobs j ON a.job_id = j.id
      LEFT JOIN companies c ON j.company_id = c.id
      ORDER BY a.applied_at DESC
    `);
    res.json({ success: true, applications: rows });
  } catch (e) {
    console.error('Get admin applications error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Admin delete student/company
app.delete('/api/admin/student/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.execute('DELETE FROM Gbu_Placement WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (e) {
    console.error('Delete student error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.delete('/api/admin/company/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.execute('DELETE FROM companies WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (e) {
    console.error('Delete company error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/admin/notifications - Create admin notification
app.post('/api/admin/notifications', async (req, res) => {
  try {
    const { title, message } = req.body;
    if (!title || !message) {
      return res.status(400).json({ success: false, message: 'Missing required fields: title, message' });
    }
    const [result] = await pool.execute(
      'INSERT INTO admin_notifications (title, message) VALUES (?, ?)',
      [title, message]
    );
    console.log('Admin notification created:', { id: result.insertId, title });
    res.json({ success: true, id: result.insertId, notification: { id: result.insertId, title, message, created_at: new Date().toISOString() } });
  } catch (e) {
    console.error('Create notification error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/admin/notifications - Get all admin notifications
app.get('/api/admin/notifications', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT id, title, message, created_at, updated_at FROM admin_notifications ORDER BY created_at DESC');
    res.json({ success: true, notifications: rows || [] });
  } catch (e) {
    console.error('Get notifications error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/admin/notifications/:id - Update admin notification
app.put('/api/admin/notifications/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, message } = req.body;
    if (!title || !message) {
      return res.status(400).json({ success: false, message: 'Missing required fields: title, message' });
    }
    await pool.execute('UPDATE admin_notifications SET title = ?, message = ? WHERE id = ?', [title, message, id]);
    console.log('Admin notification updated:', { id });
    res.json({ success: true, notification: { id: parseInt(id), title, message } });
  } catch (e) {
    console.error('Update notification error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/admin/notifications/:id - Delete admin notification
app.delete('/api/admin/notifications/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.execute('DELETE FROM admin_notifications WHERE id = ?', [id]);
    console.log('Admin notification deleted:', { id });
    res.json({ success: true });
  } catch (e) {
    console.error('Delete notification error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/student/:studentId/applications - Get applications for a student
app.get('/api/student/:studentId/applications', async (req, res) => {
  try {
    const { studentId } = req.params;

    const [applications] = await pool.execute(`
      SELECT a.*, j.title as job_title, c.name as company_name, j.location, j.salary
      FROM applications a
      LEFT JOIN jobs j ON a.job_id = j.id
      LEFT JOIN companies c ON j.company_id = c.id
      WHERE a.student_id = ?
      ORDER BY a.applied_at DESC
    `, [studentId]);

    res.json({ success: true, applications });
  } catch (e) {
    console.error('Get applications error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/applications/:id - Withdraw an application
app.delete('/api/applications/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.execute(
      'DELETE FROM applications WHERE id = ?',
      [id]
    );

    if (result[0].affectedRows > 0) {
      res.json({ success: true, message: 'Application withdrawn successfully' });
    } else {
      res.status(404).json({ success: false, message: 'Application not found' });
    }
  } catch (e) {
    console.error('Delete application error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/applications/:id - Update application status (company approval/rejection)
app.put('/api/applications/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['Pending', 'Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const result = await pool.execute(
      'UPDATE applications SET status = ? WHERE id = ?',
      [status, id]
    );

    if (result[0].affectedRows > 0) {
      res.json({ success: true, message: `Application ${status.toLowerCase()}`, status });
    } else {
      res.status(404).json({ success: false, message: 'Application not found' });
    }
  } catch (e) {
    console.error('Update application error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

const PORT = 5000;

// ==================== COMPANY APPROVAL SYSTEM ====================

// GET /api/admin/company-registrations - Admin views all pending company registrations
app.get('/api/admin/company-registrations', async (req, res) => {
  if (!req.session || !req.session.userType || req.session.userType !== 'admin') {
    return res.status(401).json({ success: false, message: 'Admin access required' });
  }

  try {
    const conn = await pool.getConnection();

    const [registrations] = await conn.execute(
      `SELECT cr.*, a.username as reviewed_by_admin 
       FROM company_registrations cr 
       LEFT JOIN admins a ON cr.reviewed_by = a.id 
       ORDER BY cr.created_at DESC`
    );

    conn.release();
    res.json({ success: true, registrations });
  } catch (e) {
    console.error('Error fetching registrations:', e.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/admin/company-registrations/:id - Admin views specific registration details
app.get('/api/admin/company-registrations/:id', async (req, res) => {
  if (!req.session || !req.session.userType || req.session.userType !== 'admin') {
    return res.status(401).json({ success: false, message: 'Admin access required' });
  }

  try {
    const { id } = req.params;
    const conn = await pool.getConnection();

    const [registrations] = await conn.execute(
      `SELECT * FROM company_registrations WHERE id = ?`,
      [id]
    );

    if (registrations.length === 0) {
      conn.release();
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    const [documents] = await conn.execute(
      `SELECT * FROM company_documents WHERE registration_id = ?`,
      [id]
    );

    conn.release();
    res.json({ 
      success: true, 
      registration: registrations[0],
      documents 
    });
  } catch (e) {
    console.error('Error fetching registration:', e.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/admin/company-registrations/:id/approve - Admin approves company registration
app.post('/api/admin/company-registrations/:id/approve', async (req, res) => {
  if (!req.session || !req.session.userType || req.session.userType !== 'admin') {
    return res.status(401).json({ success: false, message: 'Admin access required' });
  }

  let conn = null;
  try {
    const { id } = req.params;
    const { admin_notes } = req.body;

    conn = await pool.getConnection();
    await conn.beginTransaction();

    // Get registration details
    const [registrations] = await conn.execute(
      `SELECT * FROM company_registrations WHERE id = ?`,
      [id]
    );

    if (registrations.length === 0) {
      await conn.rollback();
      conn.release();
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    const reg = registrations[0];

    // Update registration status to approved
    await conn.execute(
      `UPDATE company_registrations 
       SET status = 'approved', admin_notes = ?, reviewed_by = ?, reviewed_at = NOW() 
       WHERE id = ?`,
      [admin_notes || null, req.session.userId, id]
    );

    // Create approved company from registration
    const [result] = await conn.execute(
      `INSERT INTO companies 
       (registration_id, name, contact_person, phone, email, password_hash, 
        gst_cin_number, hr_contact_name, hr_contact_email, hr_contact_phone, status, approved_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', NOW())`,
      [id, reg.company_name, reg.contact_person, reg.phone, reg.email, reg.password_hash,
       reg.gst_cin_number, reg.hr_contact_name, reg.hr_contact_email, reg.hr_contact_phone]
    );

    // Create admin notification
    await conn.execute(
      `INSERT INTO admin_notifications (title, message, type) 
       VALUES (?, ?, 'company_approved')`,
      [`Company Approved: ${reg.company_name}`, 
       `Registration for ${reg.company_name} has been approved. Confirmation email sent.`]
    );

    await conn.commit();
    conn.release();

    res.json({
      success: true,
      message: 'Company registration approved successfully',
      companyId: result.insertId
    });

  } catch (e) {
    if (conn) {
      try { 
        await conn.rollback();
        conn.release();
      } catch (err) {
        console.error('Rollback error:', err);
      }
    }
    console.error('Error approving registration:', e.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/admin/company-registrations/:id/reject - Admin rejects company registration
app.post('/api/admin/company-registrations/:id/reject', async (req, res) => {
  if (!req.session || !req.session.userType || req.session.userType !== 'admin') {
    return res.status(401).json({ success: false, message: 'Admin access required' });
  }

  let conn = null;
  try {
    const { id } = req.params;
    const { rejection_reason, admin_notes } = req.body;

    if (!rejection_reason) {
      return res.status(400).json({ success: false, message: 'Rejection reason is required' });
    }

    conn = await pool.getConnection();

    const [registrations] = await conn.execute(
      `SELECT company_name, email FROM company_registrations WHERE id = ?`,
      [id]
    );

    if (registrations.length === 0) {
      conn.release();
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    // Update registration status to rejected
    await conn.execute(
      `UPDATE company_registrations 
       SET status = 'rejected', rejection_reason = ?, admin_notes = ?, reviewed_by = ?, reviewed_at = NOW() 
       WHERE id = ?`,
      [rejection_reason, admin_notes || null, req.session.userId, id]
    );

    // Create admin notification
    await conn.execute(
      `INSERT INTO admin_notifications (title, message, type) 
       VALUES (?, ?, 'company_rejected')`,
      [`Company Rejected: ${registrations[0].company_name}`, 
       `Registration for ${registrations[0].company_name} has been rejected. Reason: ${rejection_reason}`]
    );

    conn.release();

    res.json({
      success: true,
      message: 'Company registration rejected successfully',
      reason: rejection_reason
    });

  } catch (e) {
    if (conn) {
      try { conn.release(); } catch (err) {
        console.error('Release error:', err);
      }
    }
    console.error('Error rejecting registration:', e.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/company/registration-status/:registrationId - Company checks their registration status
app.get('/api/company/registration-status/:registrationId', async (req, res) => {
  try {
    const { registrationId } = req.params;
    const conn = await pool.getConnection();

    const [registrations] = await conn.execute(
      `SELECT id, company_name, email, status, rejection_reason, created_at, reviewed_at 
       FROM company_registrations WHERE id = ?`,
      [registrationId]
    );

    if (registrations.length === 0) {
      conn.release();
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    conn.release();
    res.json({ success: true, registration: registrations[0] });

  } catch (e) {
    console.error('Error fetching status:', e.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update login to check if company is approved

async function start() {
  try {
    console.log('🔄 Starting server...');
    console.log('📊 Attempting database connection...');
    
    const dbReady = await testDb();
    if (dbReady) {
      console.log('✅ Database test passed');
      try {
        await initDb();
        console.log('✅ Database initialized');
      } catch (initErr) {
        console.warn('⚠️  Database initialization warning:', initErr && initErr.message ? initErr.message : initErr);
      }
    } else {
      console.error('');
      console.error('⚠️⚠️⚠️  DATABASE CONNECTION FAILED ⚠️⚠️⚠️');
      console.error('');
      console.error('❌ Cannot connect to MySQL database!');
      console.error('');
      console.error('📋 Fix:');
      console.error('  1. Make sure MySQL server is RUNNING');
      console.error('  2. Check .env file for correct credentials:');
      console.error('     - DB_USER=root');
      console.error('     - DB_PASSWORD=1234');
      console.error('     - DB_HOST=localhost');
      console.error('     - DB_NAME=Gbu_Placement');
      console.error('  3. Run: node scripts/test-db-connection.js');
      console.error('  4. Run: node scripts/init-db.js (to create database)');
      console.error('');
      console.error('⚠️  Server will run but API calls will FAIL!');
      console.error('');
    }
    
    console.log('🚀 Starting Express server...');
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`✅ Server running on http://127.0.0.1:${PORT}`);
      console.log(`📝 Ready to accept API requests`);
      console.log(`🔗 Frontend should proxy /api requests here`);
      if (!dbReady) {
        console.log('');
        console.log('⚠️  Database not ready - fix database connection to use API');
        console.log('');
      }
    });
  } catch (e) {
    console.error('❌ Fatal error:', e && e.stack ? e.stack : e);
    process.exit(1);
  }
}

start();

process.on('uncaughtException', e => {
  console.error('Uncaught exception:', e && e.stack ? e.stack : e);
});

process.on('unhandledRejection', e => {
  console.error('Unhandled rejection:', e && (e instanceof Error ? e.stack : e));
});

// Global error handler to ensure JSON responses for unexpected errors
app.use((err, req, res, next) => {
  console.error('Unhandled express error:', err && err.stack ? err.stack : err);
  const payload = {
    success: false,
    error: 'server_error',
    message: process.env.NODE_ENV === 'development' ? (err && err.message ? err.message : String(err)) : 'Server error'
  };
  // If headers already sent, delegate to default handler
  if (res.headersSent) return next(err);
  res.status(500).json(payload);
});
