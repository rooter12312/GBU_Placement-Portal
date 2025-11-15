#!/usr/bin/env node

/**
 * Complete Project Startup Script
 * Handles: MySQL check, Database init, Test data, Backend start
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 GBU Placement Portal - Complete Startup\n');
console.log('=' . repeat(60));

const steps = [];
let allSuccess = true;

// Step 1: Check MySQL Service
console.log('\n📋 Step 1: Verifying MySQL Service...');
try {
  const service = execSync(`Get-Service -Name MySQL80 | Select-Object -ExpandProperty Status`, {
    encoding: 'utf-8',
    shell: 'powershell.exe',
    stdio: ['pipe', 'pipe', 'pipe']
  }).trim();

  if (service.includes('Running')) {
    console.log('✅ MySQL80 service is RUNNING');
    steps.push({ step: 'MySQL Service', status: '✅' });
  } else {
    console.log('⚠️  MySQL80 service is NOT running. Starting...');
    try {
      execSync('net start MySQL80', { stdio: 'pipe' });
      console.log('✅ MySQL80 service started');
      steps.push({ step: 'MySQL Service', status: '✅ (Started)' });
    } catch (e) {
      console.log('❌ Could not start MySQL80 service');
      console.log('   Please start MySQL manually: Open Services → Find MySQL80 → Right-click → Start');
      steps.push({ step: 'MySQL Service', status: '❌ (Manual start needed)' });
      allSuccess = false;
    }
  }
} catch (e) {
  console.log('❌ MySQL80 service not found');
  console.log('   Please install MySQL 8.0 Community Server');
  steps.push({ step: 'MySQL Service', status: '❌ (Not installed)' });
  allSuccess = false;
}

// Step 2: Test MySQL Connection
console.log('\n🔌 Step 2: Testing MySQL Connection...');
try {
  const mysql = require('mysql2/promise');
  const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '1234',
    database: 'Gbu_Placement',
    waitForConnections: true,
    connectionLimit: 1,
    queueLimit: 0
  });

  pool.getConnection()
    .then(conn => {
      console.log('✅ MySQL connection successful');
      steps.push({ step: 'MySQL Connection', status: '✅' });
      conn.release();
      pool.end();
    })
    .catch(e => {
      console.log('❌ MySQL connection failed');
      console.log('   Error:', e.message);
      steps.push({ step: 'MySQL Connection', status: '❌' });
      allSuccess = false;
    });
} catch (e) {
  console.log('⚠️  Could not test connection:', e.message);
  steps.push({ step: 'MySQL Connection', status: '⚠️ (Skipped)' });
}

// Step 3: Initialize Database
console.log('\n📦 Step 3: Initializing Database...');
try {
  execSync('node scripts/init-db.js', {
    stdio: 'pipe',
    cwd: __dirname + '/..'
  });
  console.log('✅ Database initialized');
  steps.push({ step: 'Database Init', status: '✅' });
} catch (e) {
  console.log('⚠️  Database initialization skipped or warning');
  steps.push({ step: 'Database Init', status: '⚠️ (Skipped)' });
}

// Step 4: Seed Test Data
console.log('\n👥 Step 4: Creating Test Data...');
try {
  execSync('node scripts/check-and-seed.js', {
    stdio: 'pipe',
    cwd: __dirname + '/..'
  });
  console.log('✅ Test data created/verified');
  steps.push({ step: 'Test Data', status: '✅' });
} catch (e) {
  console.log('⚠️  Test data creation skipped or warning');
  steps.push({ step: 'Test Data', status: '⚠️ (Skipped)' });
}

// Summary
console.log('\n' + '=' . repeat(60));
console.log('\n📊 STARTUP SUMMARY:');
console.log('=' . repeat(60));
steps.forEach(s => {
  console.log(`${s.status} ${s.step}`);
});

console.log('\n' + '=' . repeat(60));

if (allSuccess) {
  console.log('\n✨ All systems ready!');
  console.log('\n🎯 Next Steps:');
  console.log('   1. In THIS terminal, run: npm run backend');
  console.log('   2. In a NEW terminal, run: npm run dev');
  console.log('   3. Open browser: http://localhost:5173');
  console.log('\n🔐 Test Accounts:');
  console.log('   📧 Student: student@test.com / student123');
  console.log('   🏢 Company: company@test.com / company123');
  console.log('   👨‍💼 Admin: admin@test.com / admin123');
} else {
  console.log('\n⚠️  Some systems need attention (see errors above)');
  console.log('   Fix the errors and run this script again');
}

console.log('\n' + '=' . repeat(60));
