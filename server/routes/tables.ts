import express from 'express';
import { db } from '../db/db';
import { tables } from '@shared/schema';
import { eq } from 'drizzle-orm';
import { generateQRCode } from '../utils/qrGenerator';

const router = express.Router();

// Get all tables
router.get('/', async (req, res) => {
  try {
    const allTables = await db.select().from(tables).orderBy(tables.number);
    res.json(allTables);
  } catch (error) {
    console.error('Error fetching tables:', error);
    res.status(500).json({ error: 'Failed to fetch tables' });
  }
});

// Get a single table by ID
router.get('/:id', async (req, res) => {
  try {
    const tableId = parseInt(req.params.id);
    const table = await db.select().from(tables).where(eq(tables.id, tableId)).limit(1);
    
    if (table.length === 0) {
      return res.status(404).json({ error: 'Table not found' });
    }
    
    res.json(table[0]);
  } catch (error) {
    console.error('Error fetching table:', error);
    res.status(500).json({ error: 'Failed to fetch table' });
  }
});

// Get QR code for a table
router.get('/:id/qr', async (req, res) => {
  try {
    const tableId = parseInt(req.params.id);
    const table = await db.select().from(tables).where(eq(tables.id, tableId)).limit(1);
    
    if (table.length === 0) {
      return res.status(404).json({ error: 'Table not found' });
    }
    
    const qrCode = await generateQRCode(`${process.env.BASE_URL}/table/${table[0].id}`);
    res.json({ qrCode });
  } catch (error) {
    console.error('Error generating QR code:', error);
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

// Create a new table
router.post('/', async (req, res) => {
  try {
    const { number, seats } = req.body;
    
    // Check if table number already exists
    const existingTable = await db.select().from(tables).where(eq(tables.number, number)).limit(1);
    if (existingTable.length > 0) {
      return res.status(400).json({ error: 'Table number already exists' });
    }
    
    const newTable = await db.insert(tables).values({
      number,
      seats,
      isAvailable: true,
    }).returning();
    
    res.status(201).json(newTable[0]);
  } catch (error) {
    console.error('Error creating table:', error);
    res.status(500).json({ error: 'Failed to create table' });
  }
});

// Update a table
router.put('/:id', async (req, res) => {
  try {
    const tableId = parseInt(req.params.id);
    const { number, seats, isAvailable } = req.body;
    
    // If updating table number, check if it already exists
    if (number !== undefined) {
      const existingTable = await db.select()
        .from(tables)
        .where(eq(tables.number, number))
        .where(tables.id !== tableId as any)
        .limit(1);
      
      if (existingTable.length > 0) {
        return res.status(400).json({ error: 'Table number already exists' });
      }
    }
    
    const updatedTable = await db.update(tables)
      .set({
        ...(number !== undefined && { number }),
        ...(seats !== undefined && { seats }),
        ...(isAvailable !== undefined && { isAvailable }),
      })
      .where(eq(tables.id, tableId))
      .returning();
    
    if (updatedTable.length === 0) {
      return res.status(404).json({ error: 'Table not found' });
    }
    
    res.json(updatedTable[0]);
  } catch (error) {
    console.error('Error updating table:', error);
    res.status(500).json({ error: 'Failed to update table' });
  }
});

// Delete a table
router.delete('/:id', async (req, res) => {
  try {
    const tableId = parseInt(req.params.id);
    const deletedTable = await db.delete(tables)
      .where(eq(tables.id, tableId))
      .returning();
    
    if (deletedTable.length === 0) {
      return res.status(404).json({ error: 'Table not found' });
    }
    
    res.json(deletedTable[0]);
  } catch (error) {
    console.error('Error deleting table:', error);
    res.status(500).json({ error: 'Failed to delete table' });
  }
});

export default router;
