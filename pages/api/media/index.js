import fs from 'fs';
import path from 'path';

export default function handler(req, res) {
  const uploadDir = path.join(process.cwd(), 'public/uploads');

  if (req.method === 'GET') {
    try {
      if (!fs.existsSync(uploadDir)) {
        return res.status(200).json({ success: true, data: [] });
      }
      const files = fs.readdirSync(uploadDir);
      // 过滤掉隐藏文件并组装 URL
      const mediaFiles = files
        .filter(file => !file.startsWith('.'))
        .map(file => ({
          name: file,
          url: `/uploads/${file}`,
          time: fs.statSync(path.join(uploadDir, file)).mtime.getTime()
        }))
        .sort((a, b) => b.time - a.time); // 按时间倒序

      res.status(200).json({ success: true, data: mediaFiles });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  } 
  
  else if (req.method === 'DELETE') {
    try {
      const { fileName } = req.body;
      const filePath = path.join(uploadDir, fileName);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      res.status(200).json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
}
