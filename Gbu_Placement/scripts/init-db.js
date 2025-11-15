#!/usr/bin/env node

/**
 * Database Initialization Script
 * Initialize MySQL database for GBU Placement Portal
 * Run: node scripts/init-db.js
 */

import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1234',
  database: process.env.DB_NAME || 'Gbu_Placement',
  multipleStatements: true
};

async function initializeDatabase() {
  let conn = null;

  try {
    console.log('🚀 Starting Database Initialization...\n');
    console.log('📋 Configuration:');
    console.log(`   Host: ${DB_CONFIG.host}`);
    console.log(`   User: ${DB_CONFIG.user}`);
    console.log(`   Database: ${DB_CONFIG.database}\n`);

    // Connect to MySQL
    console.log('🔌 Connecting to MySQL...');
    conn = await mysql.createConnection(DB_CONFIG);
    console.log('✅ Connected to MySQL\n');

    // Test connection
    const testConn = await mysql.createConnection({
      host: DB_CONFIG.host,
      user: DB_CONFIG.user,
      password: DB_CONFIG.password
    });
    console.log('✅ Database connection verified\n');
    testConn.end();

    // Disable foreign key checks
    console.log('⚙️ Disabling foreign key checks...');
    await conn.execute('SET FOREIGN_KEY_CHECKS=0');
    console.log('✅ Foreign key checks disabled\n');

    // Drop existing tables
    console.log('🗑️ Dropping existing tables...');
    const tablesToDrop = ['jobs', 'admin_notifications', 'Gbu_Placement', 'companies', 'admins'];
    
    for (const table of tablesToDrop) {
      try {
        await conn.execute(`DROP TABLE IF EXISTS ${table}`);
        console.log(`   ✅ Dropped ${table}`);
      } catch (e) {
        console.log(`   ⚠️ Failed to drop ${table}: ${e.message}`);
      }
    }
    console.log('');

    // Create students table
    console.log('📝 Creating Gbu_Placement (Students) table...');
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS Gbu_Placement (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100),
        father_name VARCHAR(100),
        roll_no VARCHAR(50),
        dob DATE,
        email VARCHAR(100) UNIQUE NOT NULL,
        phone VARCHAR(15),
        address VARCHAR(255),
        course VARCHAR(100),
        year VARCHAR(50),
        password_hash VARCHAR(255) NOT NULL,
        is_admin TINYINT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Gbu_Placement table created\n');

    // Create companies table
    console.log('📝 Creating companies table...');
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS companies (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        contact_person VARCHAR(255),
        phone VARCHAR(20),
        email VARCHAR(255) UNIQUE NOT NULL,
        required_course VARCHAR(100),
        min_year VARCHAR(50),
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ companies table created\n');

    // Create admins table
    console.log('📝 Creating admins table...');
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ admins table created\n');

    // Create jobs table
    console.log('📝 Creating jobs table...');
    await conn.execute(`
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
    console.log('✅ jobs table created\n');

    // Create admin_notifications table
    console.log('📝 Creating admin_notifications table...');
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS admin_notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ admin_notifications table created\n');

    // Re-enable foreign key checks
    console.log('⚙️ Re-enabling foreign key checks...');
    await conn.execute('SET FOREIGN_KEY_CHECKS=1');
    console.log('✅ Foreign key checks enabled\n');

    // Verify tables
    console.log('🔍 Verifying tables...\n');
    const [tables] = await conn.execute(`
      SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = ?
    `, [DB_CONFIG.database]);

    console.log('📊 Created tables:');
    for (const table of tables) {
      console.log(`   ✅ ${table.TABLE_NAME}`);
    }
    console.log('');

    console.log('✨ Database initialization completed successfully!\n');
    console.log('🎉 Ready to use the application.\n');

    return true;

  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    console.error('\n📋 Troubleshooting:');
    console.error('   1. Make sure MySQL is running');
    console.error('   2. Check .env file for correct database credentials');
    console.error('   3. Ensure database user has proper permissions');
    console.error('   4. Check your MySQL password in .env\n');
    return false;

  } finally {
    if (conn) {
      try {
        await conn.end();
        console.log('🔌 Database connection closed');
      } catch (closeErr) {
        console.error('Error closing connection:', closeErr.message);
      }
    }
  }
}

// Run initialization
(async () => {
  const success = await initializeDatabase();
  process.exit(success ? 0 : 1);
})();
