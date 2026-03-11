import formidable from 'formidable';
import fs from 'fs';
import path from 'path';

export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const uploadDir = path.join(process.cwd(), 'public', 'uploads');
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

  const form = formidable({
    uploadDir, keepExtensions: true, 
    maxFileSize: 100 * 1024 * 1024, // 🌟 提升至 100MB，支持视频上传
  });

  form.parse(req, (err, fields, files) => {
    if (err) return res.status(500).json({ success: false, error: '上传解析失败' });
    const file = Array.isArray(files.file) ? files.file[0] : files.file;
    if (!file) return res.status(400).json({ success: false, error: '未找到文件' });
    res.status(200).json({ success: true, url: `/uploads/${path.basename(file.filepath || file.path)}` });
  });
}
