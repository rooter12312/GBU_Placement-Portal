/**
 * Company Registration Approval System Endpoints
 * Add these to server.js
 */

// POST /api/company/register-request
// Company submits registration with documents
app.post('/api/company/register-request', async (req, res) => {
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
    if (!company_name || !email || !password || !gst_cin_number) {
      console.warn('[COMPANY REGISTER] ❌ Missing required fields');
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

    // Check if email already exists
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

// GET /api/admin/company-registrations
// Admin views all pending company registrations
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

// GET /api/admin/company-registrations/:id
// Admin views specific registration details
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

// POST /api/admin/company-registrations/:id/approve
// Admin approves company registration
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

// POST /api/admin/company-registrations/:id/reject
// Admin rejects company registration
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

// GET /api/company/registration-status/:registrationId
// Company checks their registration status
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
