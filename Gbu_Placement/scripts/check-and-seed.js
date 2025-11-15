#!/usr/bin/env node

/**
 * Database Check & Test Data Script
 * Check if database has test data and insert if missing
 * Run: node scripts/check-and-seed.js
 */

import mysql from 'mysql2/promise';
import bcryptjs from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1234',
  database: process.env.DB_NAME || 'Gbu_Placement'
};

async function checkAndSeedDatabase() {
  let conn = null;

  try {
    console.log('\n🔍 Checking database...\n');
    
    conn = await mysql.createConnection(DB_CONFIG);
    console.log('✅ Connected to database\n');

    // Check students
    console.log('📊 Checking students table...');
    const [students] = await conn.execute('SELECT COUNT(*) as count FROM Gbu_Placement');
    const studentCount = students[0].count;
    console.log(`   Found ${studentCount} student(s)\n`);

    // Check companies
    console.log('📊 Checking companies table...');
    const [companies] = await conn.execute('SELECT COUNT(*) as count FROM companies');
    const companyCount = companies[0].count;
    console.log(`   Found ${companyCount} company(ies)\n`);

    // Check admins
    console.log('📊 Checking admins table...');
    const [admins] = await conn.execute('SELECT COUNT(*) as count FROM admins');
    const adminCount = admins[0].count;
    console.log(`   Found ${adminCount} admin(s)\n`);

    // If no test data, insert test users
    if (studentCount === 0 && companyCount === 0 && adminCount === 0) {
      console.log('ℹ️  No test data found. Creating test users...\n');

      // Hash passwords
      const studentHash = await bcryptjs.hash('student123', 10);
      const companyHash = await bcryptjs.hash('company123', 10);
      const adminHash = await bcryptjs.hash('admin123', 10);

      // Insert test student
      console.log('➕ Inserting test student...');
      await conn.execute(
        `INSERT INTO Gbu_Placement (username, email, password_hash, father_name, roll_no, dob, phone, address, course, year) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          'Test Student',
          'student@test.com',
          studentHash,
          'Test Father',
          'GBU2024001',
          '2004-01-15',
          '9876543210',
          'Test City',
          'B.Tech',
          '3rd'
        ]
      );
      console.log('   ✅ Student created: student@test.com / student123\n');

      // Insert test company
      console.log('➕ Inserting test company...');
      await conn.execute(
        `INSERT INTO companies (name, email, password_hash, contact_person, phone, required_course, min_year) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          'Test Company',
          'company@test.com',
          companyHash,
          'HR Manager',
          '9999999999',
          'B.Tech',
          '3rd'
        ]
      );
      console.log('   ✅ Company created: company@test.com / company123\n');

      // Insert test admin
      console.log('➕ Inserting test admin...');
      await conn.execute(
        `INSERT INTO admins (username, email, password_hash) 
         VALUES (?, ?, ?)`,
        [
          'Test Admin',
          'admin@test.com',
          adminHash
        ]
      );
      console.log('   ✅ Admin created: admin@test.com / admin123\n');

      console.log('✨ Test data created successfully!\n');
    } else {
      console.log('✅ Database already has test data\n');
    }

    // Show all users for login
    console.log('📋 Available test accounts:\n');
    
    const [allStudents] = await conn.execute('SELECT id, email, username FROM Gbu_Placement LIMIT 5');
    if (allStudents.length > 0) {
      console.log('🎓 Students:');
      for (const s of allStudents) {
        console.log(`   Email: ${s.email} (Password: student123)`);
      }
      console.log('');
    }

    const [allCompanies] = await conn.execute('SELECT id, email, name FROM companies LIMIT 5');
    if (allCompanies.length > 0) {
      console.log('🏢 Companies:');
      for (const c of allCompanies) {
        console.log(`   Email: ${c.email} (Password: company123)`);
      }
      console.log('');
    }

    const [allAdmins] = await conn.execute('SELECT id, email, username FROM admins LIMIT 5');
    if (allAdmins.length > 0) {
      console.log('👨‍💼 Admins:');
      for (const a of allAdmins) {
        console.log(`   Email: ${a.email} (Password: admin123)`);
      }
      console.log('');
    }

    console.log('✨ Database check complete!\n');
    return true;

  } catch (error) {
    console.error('❌ ERROR:', error.message);
    console.error('\n📋 Troubleshooting:');
    console.error('   1. Make sure MySQL is running');
    console.error('   2. Check .env file for correct credentials');
    console.error('   3. Run: node scripts/init-db.js (to create tables)');
    console.error('   4. Then run: node scripts/check-and-seed.js\n');
    return false;

  } finally {
    if (conn) {
      try {
        await conn.end();
        console.log('✅ Connection closed');
      } catch (closeErr) {
        console.error('Error closing connection:', closeErr.message);
      }
    }
  }
}

// Run
(async () => {
  const success = await checkAndSeedDatabase();
  process.exit(success ? 0 : 1);
})();
