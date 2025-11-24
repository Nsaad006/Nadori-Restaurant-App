import { Router } from 'express';
import { generateTableQR } from '../utils/qrGenerator';
import { storage } from '../storage';

const router = Router();

router.get('/tables/:id/qr', async (req, res) => {
  try {
    const tableId = parseInt(req.params.id, 10);
    const table = await storage.getTableByNumber(tableId);
    
    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }

    const baseUrl = process.env.BASE_URL || `http://${req.get('host')}`;
    const qrCode = await generateTableQR(tableId, baseUrl);
    
    res.json({ qrCode });
  } catch (error) {
    console.error('Error generating QR code:', error);
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

export default router;
