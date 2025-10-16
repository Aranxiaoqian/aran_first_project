// backend/models/scriptModel.js (修改后，适配 MySQL)
const { connectDB } = require('../config/database');

class ScriptModel {
  static async getPopularScripts(limit = 6) {
    const pool = await connectDB();
    // MySQL 使用 LIMIT 语法
    const [rows] = await pool.query('SELECT * FROM scripts ORDER BY rating DESC LIMIT ?', [limit]);
    return rows;
  }
  
  static async getScriptById(id) {
    const pool = await connectDB();
    const [rows] = await pool.query('SELECT * FROM scripts WHERE id = ?', [id]);
    return rows[0] || null;
  }
  
  static async saveScript(script) {
    const pool = await connectDB();
    const sql = `
      INSERT INTO scripts 
        (title, theme, playerNum, difficulty, duration, content, description, ageRange, rating, imageUrl, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;
    const values = [
      script.title, script.theme, script.playerNum, script.difficulty,
      script.duration, script.content, script.description || script.title,
      script.ageRange || '7-12岁', script.rating || 0, script.imageUrl || null
    ];
    
    // MySQL 插入后，结果对象里包含 insertId
    const [result] = await pool.query(sql, values);
    const newScriptId = result.insertId;
    return this.getScriptById(newScriptId);
  }
  
  static async generateScript(conditions) {
    const { theme, playerNum, difficulty } = conditions;
    const pool = await connectDB();
    
    // 查找完全匹配的
    let sql = `
      SELECT * FROM scripts
      WHERE theme = ? AND playerNum = ? AND difficulty = ?
      ORDER BY rating DESC LIMIT 1
    `;
    let [rows] = await pool.query(sql, [theme, playerNum, difficulty]);
    
    if (rows.length > 0) {
      return rows[0];
    }
    
    // 找不到则放宽条件查找
    sql = `
      SELECT * FROM scripts
      WHERE theme = ? AND playerNum BETWEEN ? - 1 AND ? + 1
      ORDER BY rating DESC LIMIT 1
    `;
    [rows] = await pool.query(sql, [theme, playerNum, playerNum]);
    
    return rows[0] || null;
  }

  static async getRandomScriptByTheme(theme) {
    const pool = await connectDB();
    // MySQL 使用 RAND() 来随机排序
    const [rows] = await pool.query('SELECT * FROM scripts WHERE theme = ? ORDER BY RAND() LIMIT 1', [theme]);
    return rows[0] || null;
  }
}

module.exports = ScriptModel;