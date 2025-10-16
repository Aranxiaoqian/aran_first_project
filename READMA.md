red-script-killer/
├── frontend/
│   ├── index.html
│   ├── app.js
│   ├── style.css
│   └── assets/           # 增加静态资源目录（来自第二个结构的优点）
│       ├── images/
│       └── fonts/
├── backend/
│   ├── server.js
│   ├── config/           # 集中配置（第一个结构的优点）
│   │   └── database.js
│   ├── routes/
│   │   └── scriptRoutes.js
│   ├── controllers/
│   │   └── scriptController.js
│   └── models/
│       └── scriptModel.js
├── database/
│   └── schema.sql
└── package.json
|__ .env

以上代码实现了一个完整的儿童红色剧本杀生成器，具有以下功能：

前端界面：基于你提供的 HTML 代码扩展，实现了响应式设计、动画效果和用户交互。
后端服务：使用 Node.js 和 Express 构建，提供 API 接口用于获取剧本、生成剧本和保存剧本。
数据库连接：通过 mssql 模块连接 SQL Server 数据库，实现剧本数据的存储和查询。
核心功能：
浏览热门剧本
根据主题、人数等条件生成剧本
查看剧本详情
保存生成的剧本
使用说明
环境准备：
安装 Node.js 和 SQL Server
创建.env文件配置数据库连接信息
初始化数据库：
运行npm run init-db执行数据库脚本（可能需要根据你的 SQL Server 配置调整命令）
安装依赖：
bash
npm install


启动服务：
开发模式：npm run dev
生产模式：npm start
访问应用：
前端页面：http://localhost:3000
API 接口：http://localhost:3000/api/scripts

这个项目结构清晰，前后端分离，便于维护和扩展。你可以根据实际需求进一步完善功能，如添加用户系统、剧本评分、评论等功能。