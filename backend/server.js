// backend/server.js
// require('dotenv').config();
// const express = require('express');
// const scriptRoutes = require('./routes/scriptRoutes'); // 导入路由模块

// const app = express();

// // 中间件
// app.use(express.json()); // 解析 JSON 请求体

// // 路由注册
// app.use('/api/scripts',scriptRoutes);

// // 启动服务器
// const PORT = process.env.SERVER_PORT || 3006;
// app.listen(PORT, () => {
//   console.log(`Server running on http://localhost:${PORT}`);
// });

// backend/server.js

require('dotenv').config();
const express = require('express');
// 假设您的 database.js 在 backend/config/ 目录下
// 如果不是，请修改为正确的路径，例如 require('./database')
const { connectDB } = require('./config/database'); 
const scriptRoutes = require('./routes/scriptRoutes');
const cors = require('cors'); // <--- 第 1 步：导入 cors

const app = express();

// --- 定义并执行应用的启动函数 ---
async function startServer() {
  try {
    // 1. **首先连接数据库**
    // 这一步将在应用程序的主上下文中执行，而不是在请求处理中
    await connectDB();

    // 2. 数据库连接成功后，再配置和启动 Express 服务
    
    // 中间件
    app.use(cors()); // <--- 第 2 步：在所有路由之前使用 cors 中间件
    app.use(express.json()); // 解析 JSON 请求体

    // 路由注册
    app.use('/api/scripts', scriptRoutes);

    // 启动服务器
    const PORT = process.env.SERVER_PORT || 3006;
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });

  } catch (err) {
    console.error('数据库连接失败，详细错误信息:');
    console.error(err); // 直接打印完整的错误对象
    throw err;  // 重新抛出错误，让调用者处理
  }
}

// --- 运行启动函数 ---
startServer();