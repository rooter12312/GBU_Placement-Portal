#!/usr/bin/env node

/**
 * Complete Backend Startup Diagnostic
 * Checks everything needed to start the backend
 * Run: node scripts/diagnose-backend.js
 */

import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const checks = {
  passed: [],
  failed: []
};

async function checkMySQL() {
  console.log('\n📊 CHECK 1: MySQL Connection');
  console.log('─'.repeat(50));
  
  const config = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '1234'
  };
  
  console.log(`   Host: ${config.host}`);
  console.log(`   User: ${config.user}`);
  console.log(`   Password: ${'*'.repeat(config.password.length)}`);
  
  try {
    const conn = await mysql.createConnection(config);
    await conn.end();
    checks.passed.push('MySQL server is running ✅');
    console.log('   ✅ MySQL server is running\n');
    return true;
  } catch (err) {
    checks.failed.push(`MySQL connection failed: ${err.message}`);
    console.log(`   ❌ MySQL connection failed: ${err.message}\n`);
    console.log('   🔧 Fix: Make sure MySQL server is running\n');
    return false;
  }
}

async function checkDatabase() {
  console.log('📊 CHECK 2: Database Exists');
  console.log('─'.repeat(50));
  
  const dbName = process.env.DB_NAME || 'Gbu_Placement';
  
  try {
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '1234',
      database: dbName
    });
    await conn.end();
    checks.passed.push(`Database '${dbName}' exists ✅`);
    console.log(`   ✅ Database '${dbName}' exists\n`);
    return true;
  } catch (err) {
    if (err.code === 'ER_BAD_DB_ERROR') {
      checks.failed.push(`Database '${dbName}' does not exist`);
      console.log(`   ❌ Database '${dbName}' does not exist\n`);
      console.log('   🔧 Fix: Run node scripts/init-db.js\n');
    } else {
      checks.failed.push(`Database check failed: ${err.message}`);
      console.log(`   ❌ Error: ${err.message}\n`);
    }
    return false;
  }
}

async function checkTables() {
  console.log('📊 CHECK 3: Database Tables');
  console.log('─'.repeat(50));
  
  const requiredTables = ['Gbu_Placement', 'companies', 'admins', 'jobs', 'admin_notifications'];
  
  try {
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '1234',
      database: process.env.DB_NAME || 'Gbu_Placement'
    });
    
    const [tables] = await conn.execute(`
      SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = ?
    `, [process.env.DB_NAME || 'Gbu_Placement']);
    
    const tableNames = tables.map(t => t.TABLE_NAME);
    await conn.end();
    
    if (tableNames.length === 0) {
      checks.failed.push('No tables found in database');
      console.log('   ❌ No tables found\n');
      console.log('   🔧 Fix: Run node scripts/init-db.js\n');
      return false;
    }
    
    console.log(`   Found ${tableNames.length} tables:`);
    for (const table of tableNames) {
      const isRequired = requiredTables.includes(table);
      const status = isRequired ? '✅' : '❓';
      console.log(`      ${status} ${table}`);
    }
    
    const missing = requiredTables.filter(t => !tableNames.includes(t));
    if (missing.length > 0) {
      checks.failed.push(`Missing tables: ${missing.join(', ')}`);
      console.log(`\n   ❌ Missing tables: ${missing.join(', ')}\n`);
      console.log('   🔧 Fix: Run node scripts/init-db.js\n');
      return false;
    }
    
    checks.passed.push(`All required tables exist ✅`);
    console.log('\n   ✅ All required tables exist\n');
    return true;
  } catch (err) {
    checks.failed.push(`Table check failed: ${err.message}`);
    console.log(`   ❌ Error: ${err.message}\n`);
    return false;
  }
}

function checkEnvFile() {
  console.log('📊 CHECK 4: Environment Configuration');
  console.log('─'.repeat(50));
  
  const envFile = process.cwd() + '/.env';
  
  if (!fs.existsSync(envFile)) {
    checks.failed.push('.env file not found');
    console.log('   ❌ .env file not found\n');
    console.log('   🔧 Fix: Copy .env.example to .env\n');
    return false;
  }
  
  console.log('   ✅ .env file found');
  console.log(`   Variables set:`);
  console.log(`      DB_HOST: ${process.env.DB_HOST || 'localhost'}`);
  console.log(`      DB_USER: ${process.env.DB_USER || 'root'}`);
  console.log(`      DB_NAME: ${process.env.DB_NAME || 'Gbu_Placement'}`);
  console.log(`      PORT: ${process.env.PORT || '5000'}\n`);
  
  checks.passed.push('.env file configured ✅');
  return true;
}

function checkNodeModules() {
  console.log('📊 CHECK 5: Node Modules');
  console.log('─'.repeat(50));
  
  const nodeModules = process.cwd() + '/node_modules';
  
  if (!fs.existsSync(nodeModules)) {
    checks.failed.push('node_modules not found');
    console.log('   ❌ node_modules not found\n');
    console.log('   🔧 Fix: Run npm install\n');
    return false;
  }
  
  const requiredModules = ['express', 'mysql2', 'cors', 'dotenv', 'bcryptjs'];
  const missing = [];
  
  for (const mod of requiredModules) {
    if (!fs.existsSync(`${nodeModules}/${mod}`)) {
      missing.push(mod);
    }
  }
  
  if (missing.length > 0) {
    checks.failed.push(`Missing modules: ${missing.join(', ')}`);
    console.log(`   ❌ Missing modules: ${missing.join(', ')}\n`);
    console.log('   🔧 Fix: Run npm install\n');
    return false;
  }
  
  console.log('   ✅ All required modules installed\n');
  checks.passed.push('Node modules installed ✅');
  return true;
}

async function checkServerFile() {
  console.log('📊 CHECK 6: Server File');
  console.log('─'.repeat(50));
  
  const serverFile = process.cwd() + '/server.js';
  
  if (!fs.existsSync(serverFile)) {
    checks.failed.push('server.js not found');
    console.log('   ❌ server.js not found\n');
    return false;
  }
  
  console.log('   ✅ server.js found\n');
  checks.passed.push('server.js exists ✅');
  return true;
}

async function runDiagnostics() {
  console.log('\n' + '='.repeat(50));
  console.log('🔍 BACKEND STARTUP DIAGNOSTICS');
  console.log('='.repeat(50));
  
  // Run all checks
  const mysqlOk = await checkMySQL();
  
  if (!mysqlOk) {
    console.log('\n❌ CANNOT CONTINUE: MySQL not running\n');
    console.log('🔧 Please start MySQL and try again\n');
    showSummary();
    return false;
  }
  
  const dbOk = await checkDatabase();
  const tablesOk = await checkTables();
  const envOk = checkEnvFile();
  const modulesOk = checkNodeModules();
  const serverOk = await checkServerFile();
  
  showSummary();
  
  if (checks.failed.length === 0) {
    console.log('✨ All checks passed! You can now run:\n');
    console.log('   npm run backend\n');
    return true;
  } else {
    return false;
  }
}

function showSummary() {
  console.log('\n' + '='.repeat(50));
  console.log('📋 SUMMARY');
  console.log('='.repeat(50));
  
  if (checks.passed.length > 0) {
    console.log('\n✅ Passed:');
    for (const check of checks.passed) {
      console.log(`   ${check}`);
    }
  }
  
  if (checks.failed.length > 0) {
    console.log('\n❌ Failed:');
    for (const check of checks.failed) {
      console.log(`   ${check}`);
    }
    console.log('\n🔧 Fix the issues above and try again\n');
  }
  
  console.log('='.repeat(50) + '\n');
}

// Run diagnostics
(async () => {
  const success = await runDiagnostics();
  process.exit(success ? 0 : 1);
})();
