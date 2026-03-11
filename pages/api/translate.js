import { translate } from 'bing-translate-api';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { texts, targetLang } = req.body;
  // texts 结构: { name: '中文名', series: '系列名', desc: '描述' }
  
  try {
    const translated = {};
    // 遍历需要翻译的字段
    for (const key in texts) {
      if (texts[key] && texts[key].trim() !== '') {
        // 调用 Bing 翻译引擎
        const result = await translate(texts[key], null, targetLang);
        translated[key] = result.translation;
      } else {
        translated[key] = '';
      }
    }
    
    res.status(200).json({ success: true, data: translated });
  } catch (error) {
    console.error('翻译失败:', error);
    res.status(500).json({ success: false, error: '翻译服务暂时不可用' });
  }
}
