import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { DB_NAME } from '../constants.js';

dotenv.config({
    path:'./.env'
});

const pool = mysql.createPool({
    host: process.env.MYSQL_HOST || 'localhost',
    user: process.env.MYSQL_USER ||'root',
    database: DB_NAME,
    password: process.env.MYSQL_PASSWORD || '',
    port: process.env.MYSQL_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    maxIdle: 10, // max idle connections, the default value is the same as `connectionLimit`
    idleTimeout: 60000, // idle connections timeout, in milliseconds, the default value 60000
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
  });

  const connectDB = async()=>{
    try {
        const connection = await pool.getConnection();
        const [rows] = await connection.query("SELECT NOW() AS now");
        console.log("✅ MySQL connected successfully at:", rows[0].now);

        connection.release();
    } catch (error) {
        console.error("❌ MySQL connection error:", error);
        throw error;
    }
  }

  export {connectDB,pool}