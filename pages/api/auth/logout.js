import cookie from 'cookie';
export default function handler(req, res) {
  res.setHeader('Set-Cookie', cookie.serialize('cheermo_auth', '', { maxAge: -1, path: '/' }));
  res.status(200).json({ success: true });
}
