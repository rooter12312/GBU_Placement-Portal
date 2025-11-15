#!/usr/bin/env node

/**
 * Initialize Database with Company Registration Approval System
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '1234',
  database: 'Gbu_Placement',
  connectionLimit: 1
});

async function initDb() {
  let conn = null;
  try {
    conn = await pool.getConnection();
    console.log('🚀 Starting Database Initialization...\n');

    // Disable foreign key checks
    await conn.query('SET FOREIGN_KEY_CHECKS=0');

    // Drop existing tables
    const tables = ['jobs', 'admin_notifications', 'company_documents', 'company_registrations', 'Gbu_Placement', 'companies', 'admins'];
    for (const table of tables) {
      try {
        await conn.query(`DROP TABLE IF EXISTS ${table}`);
        console.log(`✅ Dropped ${table}`);
      } catch (e) {
        console.log(`⚠️ Could not drop ${table}:`, e.message);
      }
    }

    console.log('\n📝 Creating tables...\n');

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
    console.log('✅ Gbu_Placement (Students) table created');

    // Create company registrations table (with approval system)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS company_registrations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        company_name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        contact_person VARCHAR(255) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        gst_cin_number VARCHAR(50) NOT NULL,
        hr_contact_name VARCHAR(255) NOT NULL,
        hr_contact_email VARCHAR(255) NOT NULL,
        hr_contact_phone VARCHAR(20) NOT NULL,
        registration_certificate_url VARCHAR(500),
        status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
        rejection_reason VARCHAR(500),
        admin_notes TEXT,
        reviewed_by INT,
        reviewed_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (reviewed_by) REFERENCES admins(id) ON DELETE SET NULL
      )
    `);
    console.log('✅ company_registrations table created');

    // Create company documents table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS company_documents (
        id INT AUTO_INCREMENT PRIMARY KEY,
        registration_id INT NOT NULL,
        document_type VARCHAR(100) NOT NULL,
        document_name VARCHAR(255) NOT NULL,
        document_url VARCHAR(500) NOT NULL,
        upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (registration_id) REFERENCES company_registrations(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ company_documents table created');

    // Create approved companies table (after approval)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS companies (
        id INT AUTO_INCREMENT PRIMARY KEY,
        registration_id INT NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        contact_person VARCHAR(255),
        phone VARCHAR(20),
        email VARCHAR(255) UNIQUE,
        password_hash VARCHAR(255),
        gst_cin_number VARCHAR(50),
        hr_contact_name VARCHAR(255),
        hr_contact_email VARCHAR(255),
        hr_contact_phone VARCHAR(20),
        required_course VARCHAR(100),
        min_year VARCHAR(50),
        status ENUM('active', 'inactive') DEFAULT 'active',
        approved_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (registration_id) REFERENCES company_registrations(id)
      )
    `);
    console.log('✅ companies table created');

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
    console.log('✅ admins table created');

    // Create jobs table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS jobs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        company_id INT,
        title VARCHAR(255),
        description TEXT,
        salary VARCHAR(50),
        location VARCHAR(255),
        requirements TEXT,
        application_deadline DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ jobs table created');

    // Create admin notifications table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS admin_notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255),
        message TEXT NOT NULL,
        admin_id INT,
        type VARCHAR(50),
        reference_id INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ admin_notifications table created');

    // Re-enable foreign key checks
    await conn.query('SET FOREIGN_KEY_CHECKS=1');

    console.log('\n✨ Database initialization completed successfully!');
    console.log('🎉 Ready to use the application.\n');

    conn.release();
  } catch (e) {
    console.error('❌ Error:', e.message);
    if (conn) conn.release();
    process.exit(1);
  } finally {
    await pool.end();
  }
}

initDb();
