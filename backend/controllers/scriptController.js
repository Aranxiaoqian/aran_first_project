//backend/controllers/scriptController.js
const ScriptModel = require('../models/scriptModel');

// 获取热门剧本
exports.getPopularScripts = async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit) : 6;
    const scripts = await ScriptModel.getPopularScripts(limit);
    res.status(200).json(scripts);
  } catch (error) {
    console.error('获取热门剧本失败:', error);
    res.status(500).json({ message: '获取热门剧本失败', error: error.message });
  }
};

// 获取剧本详情
exports.getScriptById = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: '无效的剧本ID' });
    }
    
    const script = await ScriptModel.getScriptById(id);
    if (!script) {
      return res.status(404).json({ message: '未找到该剧本' });
    }
    
    res.status(200).json(script);
  } catch (error) {
    console.error('获取剧本详情失败:', error);
    res.status(500).json({ message: '获取剧本详情失败', error: error.message });
  }
};

// 生成剧本
exports.generateScript = async (req, res) => {
  try {
    const { theme, playerNum, difficulty} = req.body;
    
    // 验证请求数据
    if (!theme || !playerNum || !difficulty) {
      return res.status(400).json({ message: '请提供完整的剧本生成条件' });
    }
    
    // 从数据库获取匹配的剧本
    let script = await ScriptModel.generateScript({
      theme,
      playerNum: parseInt(playerNum),
      difficulty,
    });
    
    // 如果数据库中没有匹配的剧本，生成一个基础剧本
    if (!script) {
      script = generateBaseScript(theme, playerNum, difficulty);
    }
    
    res.status(200).json(script);
  } catch (error) {
    console.error('生成剧本失败:', error);
    res.status(500).json({ message: '生成剧本失败', error: error.message });
  }
};

// 保存剧本
exports.saveScript = async (req, res) => {
  try {
    const scriptData = req.body;
    
    // 验证剧本数据
    if (!scriptData.title || !scriptData.content) {
      return res.status(400).json({ message: '剧本标题和内容不能为空' });
    }
    
    const savedScript = await ScriptModel.saveScript(scriptData);
    res.status(201).json({
      message: '剧本保存成功',
      script: savedScript
    });
  } catch (error) {
    console.error('保存剧本失败:', error);
    res.status(500).json({ message: '保存剧本失败', error: error.message });
  }
};

// 随机获取一个剧本
exports.getRandomScriptByTheme = async (req, res) => {
  try {
    const { theme } = req.params;
    if (!theme) {
      return res.status(400).json({ message: '请提供剧本主题' });
    }
    
    const script = await ScriptModel.getRandomScriptByTheme(theme);
    
    if (!script) {
      // 如果该主题下没有剧本，可以返回一个提示或一个默认剧本
      return res.status(404).json({ message: '未找到该主题下的剧本' });
    }
    
    res.status(200).json(script);
  } catch (error) {
    console.error('随机获取剧本失败:', error);
    res.status(500).json({ message: '随机获取剧本失败', error: error.message });
  }
};

// 生成基础剧本（当数据库中没有匹配的剧本时使用）
function generateBaseScript(theme, playerNum, difficulty) {
  // 基础剧本模板
  const baseScript = {
    title: `${theme} (${playerNum}人版)`,
    theme,
    playerNum: parseInt(playerNum),
    difficulty,
    description: `这是一个关于${theme}的剧本，适合${playerNum}人参与。`,
    ageRange: getAgeRangeByDifficulty(difficulty),
    rating: 0,
    content: `
      <div class="space-y-3">
        <h4 class="font-bold text-lg">故事背景</h4>
        <p>这是一个发生在${theme}时期的故事。${playerNum}名年轻的小英雄们将踏上一段充满挑战的旅程，他们需要团结一心，克服各种困难，完成一项重要的任务。</p>
        
        <h4 class="font-bold text-lg">角色设置</h4>
        <ul class="list-disc pl-5">
          ${Array.from({ length: parseInt(playerNum) }, (_, i) => 
            `<li><span class="font-medium">小英雄${i + 1}</span>：勇敢机智，有自己独特的技能和特点</li>`
          ).join('')}
        </ul>
        
        <h4 class="font-bold text-lg">游戏目标</h4>
        <p>合作完成一项重要的革命任务，体验革命先辈的奋斗精神。</p>
        
        <h4 class="font-bold text-lg">任务环节</h4>
        <ul class="list-disc pl-5">
          <li>接受任务，了解背景和目标</li>
          <li>准备必要的装备和知识</li>
          <li>克服途中的各种困难和挑战</li>
          <li>与同伴密切合作，发挥各自优势</li>
          <li>完成最终任务，庆祝胜利</li>
        </ul>
        
        <h4 class="font-bold text-lg">历史意义</h4>
        <p>通过这个剧本，我们可以了解${theme}时期的历史背景，感受革命先辈们为了理想和信念所做出的努力和牺牲，培养爱国情怀和团队合作精神。</p>
      </div>
    `
  };
  
  return baseScript;
}

// 根据难度获取适合的年龄范围
function getAgeRangeByDifficulty(difficulty) {
  switch (difficulty) {
    case 'easy':
      return '6-8岁';
    case 'medium':
      return '9-12岁';
    case 'hard':
      return '13岁以上';
    default:
      return '7-12岁';
  }
}
