#!/usr/bin/env node

/**
 * Check MySQL Installation & Service on Windows
 * This script helps diagnose MySQL service status
 */

const { execSync } = require('child_process');

console.log('🔍 Checking MySQL Service Status...\n');

try {
  // Check if MySQL service exists
  console.log('📋 Installed MySQL Services:');
  try {
    const services = execSync('Get-Service | Where-Object {$_.Name -like "*MySQL*"} | Select-Object Name, Status', {
      encoding: 'utf-8',
      shell: 'powershell.exe',
      stdio: ['pipe', 'pipe', 'pipe']
    });
    
    if (services.trim()) {
      console.log(services);
    } else {
      console.log('❌ No MySQL services found');
    }
  } catch (e) {
    console.log('❌ Error listing services');
  }

  console.log('\n🔌 Checking Port 3306 (MySQL default):');
  try {
    const portCheck = execSync('netstat -ano | findstr ":3306"', {
      encoding: 'utf-8',
      shell: 'cmd.exe',
      stdio: ['pipe', 'pipe', 'pipe']
    });
    
    if (portCheck.trim()) {
      console.log('✅ MySQL is listening on port 3306');
      console.log(portCheck);
    } else {
      console.log('❌ MySQL is NOT listening on port 3306');
    }
  } catch (e) {
    console.log('❌ MySQL is NOT listening on port 3306');
  }

  console.log('\n💾 MySQL Installation Paths:');
  try {
    const path1 = execSync('Test-Path "C:\\Program Files\\MySQL\\MySQL Server 8.0" -PathType Container', {
      encoding: 'utf-8',
      shell: 'powershell.exe'
    });
    
    if (path1.includes('True')) {
      console.log('✅ Found: C:\\Program Files\\MySQL\\MySQL Server 8.0');
    }
  } catch (e) {
    console.log('❌ MySQL 8.0 not found at default location');
  }

  console.log('\n✨ NEXT STEPS:');
  console.log('1. Open PowerShell as ADMINISTRATOR');
  console.log('2. Run: net start MySQL80');
  console.log('3. Wait 10 seconds');
  console.log('4. Run: node scripts/test-mysql.js');
  console.log('5. If successful, run: npm run backend');

} catch (error) {
  console.error('Error:', error.message);
}
