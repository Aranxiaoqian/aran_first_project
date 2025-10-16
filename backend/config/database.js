// backend/config/database.js (修改后)
const mysql = require('mysql2/promise');
require('dotenv').config();

const config = {
  host: 'localhost',                // 部署到服务器上时，这里是 'localhost'
  user: 'root',           // 您刚才创建的 MySQL 用户名
  password: '1234',          // 您刚才设置的密码
  database: 'redscriptdb',            // 您创建的数据库名
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};
// const config = {
//   host: 'localhost',                // 部署到服务器上时，这里是 'localhost'
//   user: 'redscript_user',           // 您刚才创建的 MySQL 用户名
//   password: 'Password123',          // 您刚才设置的密码
//   database: 'redscriptdb',            // 您创建的数据库名
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0
// };

// 数据库连接池
let pool;

async function connectDB() {
  if (!pool) {
    console.log('--- 准备连接 MySQL 数据库 ---');
    pool = mysql.createPool(config);
    // 尝试获取一个连接以测试连接性
    const connection = await pool.getConnection();
    console.log('成功连接到 MySQL 数据库!');
    connection.release(); // 释放连接
  }
  return pool;
}

// 注意：MySQL的连接池通常不需要手动关闭
async function closeDB() {
  if (pool) {
    await pool.end();
    pool = null;
    console.log('MySQL 连接池已关闭');
  }
}

module.exports = {
  connectDB,
  closeDB
};