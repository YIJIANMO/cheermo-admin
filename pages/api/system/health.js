import dbConnect from '../../../lib/mongodb';
import mongoose from 'mongoose';
import Product from '../../../models/Product';
import Inquiry from '../../../models/Inquiry';

export default async function handler(req, res) {
  const startTime = Date.now();
  let dbStatus = 'red';
  let stats = { products: 0, inquiries: 0 };
  let dbError = null;

  // 1. 探测底层数据库
  try {
    await dbConnect();
    if (mongoose.connection.readyState === 1) {
      dbStatus = 'green';
      stats.products = await Product.countDocuments();
      stats.inquiries = await Inquiry.countDocuments();
    }
  } catch (error) {
    dbError = error.message;
  }

  // 2. 探测本地前端节点 (3000 和 3002)
  const checkNode = async (port) => {
    try {
      // 设置 2 秒超时，防止卡死
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      const r = await fetch(`http://127.0.0.1:${port}`, { method: 'HEAD', signal: controller.signal });
      clearTimeout(timeoutId);
      return r.ok ? 'green' : 'red';
    } catch {
      return 'red';
    }
  };

  const node3000 = await checkNode(3000);
  const node3002 = await checkNode(3002);

  const latency = Date.now() - startTime;

  res.status(200).json({
    success: true,
    database: { status: dbStatus, error: dbError },
    frontends: { 
      node_3000: node3000, 
      node_3002: node3002 
    },
    stats,
    latency: `${latency}ms`,
    timestamp: new Date().toISOString()
  });
}
