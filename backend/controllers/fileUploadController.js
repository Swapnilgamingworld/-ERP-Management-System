const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pool = require('../db');

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = file.fieldname === 'productImage' ? 'products' : 'invoices';
    const dir = path.join(uploadsDir, folder);
    
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter for products (images only)
const imageFileFilter = (req, file, cb) => {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed for products'), false);
  }
};

// File filter for invoices (PDF, image, or document)
const invoiceFileFilter = (req, file, cb) => {
  const allowedMimes = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF, images, or documents are allowed for invoices'), false);
  }
};

// Create multer instances
const uploadProductImage = multer({
  storage: storage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

const uploadInvoice = multer({
  storage: storage,
  fileFilter: invoiceFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Upload product image
const uploadProductImageHandler = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ error: 'Product ID is required' });
    }

    // Update product with image path
    const query = `
      UPDATE products 
      SET image_url = $1
      WHERE id = $2
      RETURNING *
    `;

    const relativePath = `/uploads/products/${req.file.filename}`;
    const result = await pool.query(query, [relativePath, productId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({
      success: true,
      product: result.rows[0],
      imagePath: relativePath
    });
  } catch (error) {
    console.error('Error uploading product image:', error);
    res.status(500).json({ error: error.message });
  }
};

// Upload invoice attachment
const uploadInvoiceHandler = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { orderId, description } = req.body;

    if (!orderId) {
      return res.status(400).json({ error: 'Order ID is required' });
    }

    // Store invoice metadata
    const query = `
      INSERT INTO invoices (order_id, file_path, file_name, description, uploaded_at)
      VALUES ($1, $2, $3, $4, NOW())
      RETURNING *
    `;

    const relativePath = `/uploads/invoices/${req.file.filename}`;
    const result = await pool.query(query, [
      orderId,
      relativePath,
      req.file.originalname,
      description || ''
    ]);

    res.json({
      success: true,
      invoice: result.rows[0],
      filePath: relativePath
    });
  } catch (error) {
    console.error('Error uploading invoice:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get product image
const getProductImage = async (req, res) => {
  try {
    const { productId } = req.params;

    const query = 'SELECT image_url FROM products WHERE id = $1';
    const result = await pool.query(query, [productId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({
      productId,
      imageUrl: result.rows[0].image_url
    });
  } catch (error) {
    console.error('Error fetching product image:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get order invoices
const getOrderInvoices = async (req, res) => {
  try {
    const { orderId } = req.params;

    const query = `
      SELECT id, order_id, file_path, file_name, description, uploaded_at
      FROM invoices
      WHERE order_id = $1
      ORDER BY uploaded_at DESC
    `;

    const result = await pool.query(query, [orderId]);

    res.json({
      orderId,
      invoices: result.rows
    });
  } catch (error) {
    console.error('Error fetching invoices:', error);
    res.status(500).json({ error: error.message });
  }
};

// Delete invoice
const deleteInvoice = async (req, res) => {
  try {
    const { invoiceId } = req.params;

    // Get invoice details
    const getQuery = 'SELECT file_path FROM invoices WHERE id = $1';
    const getResult = await pool.query(getQuery, [invoiceId]);

    if (getResult.rows.length === 0) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    const filePath = path.join(__dirname, '../', getResult.rows[0].file_path);

    // Delete file from storage
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete from database
    const deleteQuery = 'DELETE FROM invoices WHERE id = $1 RETURNING id';
    await pool.query(deleteQuery, [invoiceId]);

    res.json({ success: true, message: 'Invoice deleted' });
  } catch (error) {
    console.error('Error deleting invoice:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  uploadProductImage,
  uploadProductImageHandler,
  uploadInvoiceHandler,
  getProductImage,
  getOrderInvoices,
  deleteInvoice,
  uploadProductImage: uploadProductImage.single('productImage'),
  uploadInvoice: uploadInvoice.single('invoice')
};
