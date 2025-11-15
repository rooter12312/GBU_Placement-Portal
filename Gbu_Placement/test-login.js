import mysql from 'mysql2/promise';

async function testDatabaseConnection() {
  const DB_CONFIG = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '1234',
    database: process.env.DB_NAME || 'Gbu_Placement',
  };

  console.log('Testing database connection with config:');
  console.log({
    host: DB_CONFIG.host,
    user: DB_CONFIG.user,
    database: DB_CONFIG.database
  });

  try {
    const connection = await mysql.createConnection(DB_CONFIG);
    console.log('\n✅ Database connection successful!');
    
    // Check if tables exist
    const [tables] = await connection.execute(`
      SELECT TABLE_NAME FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = ?
    `, [DB_CONFIG.database]);
    
    console.log('\n📋 Tables in database:');
    tables.forEach((table) => {
      console.log(`  - ${table.TABLE_NAME}`);
    });
    
    // Check users in Gbu_Placement table
    const [users] = await connection.execute('SELECT id, username, email, is_admin FROM Gbu_Placement LIMIT 10');
    console.log('\n👥 Users in Gbu_Placement table:');
    if (users.length === 0) {
      console.log('  (No users found - you need to register first)');
    } else {
      users.forEach((user) => {
        console.log(`  - ID: ${user.id}, Username: ${user.username}, Email: ${user.email}, Admin: ${user.is_admin}`);
      });
    }
    
    // Check companies
    const [companies] = await connection.execute('SELECT id, name, email FROM companies LIMIT 10');
    console.log('\n🏢 Companies in database:');
    if (companies.length === 0) {
      console.log('  (No companies found)');
    } else {
      companies.forEach((company) => {
        console.log(`  - ID: ${company.id}, Name: ${company.name}, Email: ${company.email}`);
      });
    }
    
    await connection.end();
  } catch (error) {
    console.error('\n❌ Database connection failed!');
    console.error('Error details:');
    console.error({
      code: error.code,
      message: error.message,
      errno: error.errno,
      sqlState: error.sqlState
    });
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('\n💡 Hint: Check your DB_USER and DB_PASSWORD in .env');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('\n💡 Hint: Database "Gbu_Placement" does not exist. Create it first.');
    } else if (error.code === 'PROTOCOL_CONNECTION_LOST') {
      console.error('\n💡 Hint: MySQL server is not running or not reachable at ' + DB_CONFIG.host);
    }
  }
}

testDatabaseConnection();
