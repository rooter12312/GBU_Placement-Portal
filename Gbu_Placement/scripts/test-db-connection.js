#!/usr/bin/env node

/**
 * Quick Database Connection Test
 * Run: node scripts/test-db-connection.js
 */

import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1234',
  database: process.env.DB_NAME || 'Gbu_Placement'
};

async function testConnection() {
  console.log('\n🔍 Testing Database Connection...\n');
  console.log('📋 Configuration:');
  console.log(`   Host: ${DB_CONFIG.host}`);
  console.log(`   User: ${DB_CONFIG.user}`);
  console.log(`   Database: ${DB_CONFIG.database}\n`);

  try {
    console.log('🔌 Attempting connection...');
    const conn = await mysql.createConnection({
      host: DB_CONFIG.host,
      user: DB_CONFIG.user,
      password: DB_CONFIG.password,
      database: DB_CONFIG.database
    });
    
    console.log('✅ Connection successful!\n');
    
    // Test query
    console.log('📊 Testing query execution...');
    const [result] = await conn.execute('SELECT 1 as test');
    console.log('✅ Query successful!\n');
    
    // Check tables
    console.log('📋 Checking tables...');
    const [tables] = await conn.execute(`
      SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = ?
    `, [DB_CONFIG.database]);
    
    if (tables.length === 0) {
      console.log('⚠️  No tables found. Run: node scripts/init-db.js\n');
    } else {
      console.log('✅ Found tables:');
      for (const t of tables) {
        console.log(`   - ${t.TABLE_NAME}`);
      }
      console.log('');
    }
    
    await conn.end();
    console.log('✨ Database connection OK!\n');
    return true;

  } catch (error) {
    console.error('❌ Connection failed!\n');
    console.error('Error:', error.message);
    console.error('\n📋 Troubleshooting:\n');
    
    if (error.code === 'ER_ACCESS_DENIED_FOR_USER') {
      console.error('   ❌ Wrong password or username');
      console.error('   Check: .env file or MySQL user permissions\n');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('   ❌ Database does not exist');
      console.error('   Run: node scripts/init-db.js\n');
    } else if (error.code === 'PROTOCOL_CONNECTION_LOST') {
      console.error('   ❌ MySQL server is not running');
      console.error('   Start MySQL first\n');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('   ❌ Cannot connect to MySQL server');
      console.error('   Check: MySQL is running on localhost:3306\n');
    } else {
      console.error('   Error code:', error.code);
      console.error('   Message:', error.message, '\n');
    }
    
    console.error('📌 Steps to fix:\n');
    console.error('   1. Make sure MySQL server is running');
    console.error('   2. Check username: root');
    console.error('   3. Check password: 1234');
    console.error('   4. Check .env file for credentials\n');
    
    return false;
  }
}

(async () => {
  const success = await testConnection();
  process.exit(success ? 0 : 1);
})();
