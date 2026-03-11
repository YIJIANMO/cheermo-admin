import dbConnect from '../../../lib/mongodb';
import Product from '../../../models/Product';

export default async function handler(req, res) {
  await dbConnect();
  if (req.method === 'POST') {
    try {
      // 强制格式转换，确保 new.js 存入的数据符合 String 规范
      const body = req.body;
      body.language = String(body.language || '1');
      body.category = String(body.category || '1');
      const product = await Product.create(body);
      res.status(201).json({ success: true, data: product });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  } else if (req.method === 'GET') {
    const products = await Product.find({}).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: products });
  }
}
