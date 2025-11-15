import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function testConnection() {
    const config = {
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '1234',
        database: process.env.DB_NAME || 'Gbu_Placement'
    };

    console.log('Testing database connection with config:', {
        ...config,
        password: '[REDACTED]'
    });

    try {
        const connection = await mysql.createConnection(config);
        console.log('Successfully connected to database!');
        await connection.execute('SELECT 1');
        console.log('Successfully executed test query!');
        await connection.end();
    } catch (error) {
        console.error('Database connection error:', error);
    }
}

testConnection().catch(console.error);