import dbConnect from '../../lib/mongodb';
export default async function handler(req, res) {
  try {
    await dbConnect();
    res.status(200).json({ connected: true, timestamp: new Date() });
  } catch (error) {
    res.status(500).json({ connected: false, error: 'DB Connection Failed' });
  }
}
