import cookie from 'cookie';

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { username, password } = req.body;

  // 🔐 默认超级管理员账号密码 (后续可连数据库校验)
  if (username === 'admin' && password === 'admin888') {
    res.setHeader('Set-Cookie', cookie.serialize('cheermo_auth', 'true', {
      httpOnly: true, secure: process.env.NODE_ENV !== 'development',
      maxAge: 60 * 60 * 24 * 7, // 7天免登录
      path: '/'
    }));
    return res.status(200).json({ success: true });
  }
  return res.status(401).json({ success: false, message: '账号或密码错误' });
}
