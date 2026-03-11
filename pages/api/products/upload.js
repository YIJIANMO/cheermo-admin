import formidable from 'formidable';
import fs from 'fs';
import path from 'path';

// 禁用 Next.js 默认的 Body 解析，因为我们要处理文件流
export const config = {
  api: { bodyParser: false },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });

  // 确保上传目录存在
  const uploadDir = path.join(process.cwd(), 'public/uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const form = formidable({
    uploadDir,
    keepExtensions: true,
    // 自动生成唯一文件名：时间戳-原名
    filename: (name, ext, part) => `${Date.now()}-${part.originalFilename}`,
  });

  form.parse(req, (err, fields, files) => {
    if (err) return res.status(500).json({ error: err.message });

    const file = files.file[0]; // 获取上传的文件对象
    
    // 返回相对路径。这是“搬迁不失联”的核心：
    // 我们只存 /uploads/xxx.jpg，前端渲染时再根据环境变量拼接域名。
    res.status(200).json({ 
      url: `/uploads/${file.newFilename}` 
    });
  });
}