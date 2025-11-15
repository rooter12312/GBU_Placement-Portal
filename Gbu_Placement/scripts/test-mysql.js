#!/usr/bin/env node

/**
 * Simple MySQL Test
 * Just test if MySQL is accessible
 * Run: node scripts/test-mysql.js
 */

import mysql from 'mysql2/promise';

async function test() {
  console.log('\n🔍 Testing MySQL Connection...\n');
  
  const config = {
    host: 'localhost',
    user: 'root',
    password: '1234'
  };
  
  console.log(`Connecting to: ${config.host}`);
  console.log(`User: ${config.user}`);
  console.log('Password: ****\n');
  
  try {
    const conn = await mysql.createConnection(config);
    console.log('✅ MySQL is running and accessible!\n');
    await conn.end();
    return true;
  } catch (err) {
    console.error('❌ Cannot connect to MySQL:\n');
    console.error(`Error: ${err.message}\n`);
    
    if (err.code === 'PROTOCOL_CONNECTION_LOST' || err.code === 'ECONNREFUSED') {
      console.log('🔧 FIX: Start MySQL Server\n');
      console.log('On Windows:');
      console.log('  • Open Services (services.msc)');
      console.log('  • Find "MySQL80" or "MySQL..."');
      console.log('  • Right-click and select "Start"\n');
      console.log('Or use command line:');
      console.log('  net start MySQL80\n');
    }
    
    return false;
  }
}

(async () => {
  const success = await test();
  process.exit(success ? 0 : 1);
})();
