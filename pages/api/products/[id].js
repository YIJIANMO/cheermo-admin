import dbConnect from '../../../lib/mongodb';
import Product from '../../../models/Product';

export default async function handler(req, res) {
  await dbConnect();
  const { id } = req.query;
  
  if (req.method === 'GET') {
    try {
      const product = await Product.findById(id);
      res.status(200).json({ success: true, data: product });
    } catch (e) { res.status(400).json({ success: false }); }
  } 
  else if (req.method === 'PUT') {
    try {
      const product = await Product.findByIdAndUpdate(id, req.body, { new: true });
      res.status(200).json({ success: true, data: product });
    } catch (e) { res.status(400).json({ success: false }); }
  }
}
