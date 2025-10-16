//backend/routes/scriptRoutes.js
const express = require('express');
const router = express.Router();
const scriptController = require('../controllers/scriptController');

// 获取热门剧本
router.get('/popular', scriptController.getPopularScripts);

// ★★★ 新增路由：根据主题随机获取一个剧本 ★★★
router.get('/random/:theme', scriptController.getRandomScriptByTheme);

// 根据ID获取剧本详情
router.get('/:id', scriptController.getScriptById);

// 生成剧本
router.post('/generate', scriptController.generateScript);

// 保存剧本
router.post('/save', scriptController.saveScript);

module.exports = router;
