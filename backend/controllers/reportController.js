const pool = require('../db');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

// helper to compute aggregated report data used in both exports
async function buildReportData() {
  const ordersRes = await pool.query('SELECT * FROM orders');
  const productsRes = await pool.query('SELECT * FROM products');

  const orders = ordersRes.rows;
  const products = productsRes.rows;

  const completedOrders = orders.filter(o => o.status === 'completed');
  const totalRevenue = completedOrders.reduce((sum, o) => sum + o.total_amount, 0);
  const averageOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;

  const lowStockProducts = products.filter(p => p.quantity <= 10 && p.quantity > 0);
  const outOfStockProducts = products.filter(p => p.quantity === 0);

  return {
    totalOrders: orders.length,
    completedOrders: completedOrders.length,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
    cancelledOrders: orders.filter(o => o.status === 'cancelled').length,
    totalRevenue,
    averageOrderValue,
    totalProducts: products.length,
    lowStockProducts,
    outOfStockProducts,
    totalInventoryValue: products.reduce((sum, p) => sum + (p.price * p.quantity), 0),
    orders,
    products
  };
}

// exports report in the requested format (xlsx or pdf)
const exportReport = async (req, res) => {
  try {
    const format = (req.query.format || '').toLowerCase();
    if (!['xlsx', 'pdf'].includes(format)) {
      return res.status(400).json({ error: 'Format must be "xlsx" or "pdf"' });
    }

    const data = await buildReportData();
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `erp-report-${timestamp}.${format}`;

    if (format === 'xlsx') {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet('Summary');

      // write header
      sheet.addRow(['ERP System Report']);
      sheet.addRow(['Generated on', new Date().toLocaleString()]);
      sheet.addRow([]);

      sheet.addRow(['ORDERS SUMMARY']);
      sheet.addRow(['Total Orders', data.totalOrders]);
      sheet.addRow(['Completed Orders', data.completedOrders]);
      sheet.addRow(['Pending Orders', data.pendingOrders]);
      sheet.addRow(['Cancelled Orders', data.cancelledOrders]);
      sheet.addRow(['Total Revenue', data.totalRevenue]);
      sheet.addRow(['Average Order Value', data.averageOrderValue]);
      sheet.addRow([]);

      sheet.addRow(['INVENTORY SUMMARY']);
      sheet.addRow(['Total Products', data.totalProducts]);
      sheet.addRow(['Low Stock Items', data.lowStockProducts.length]);
      sheet.addRow(['Out of Stock Items', data.outOfStockProducts.length]);
      sheet.addRow(['Total Inventory Value', data.totalInventoryValue]);

      // set response headers and stream workbook
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

      await workbook.xlsx.write(res);
      res.end();
    } else if (format === 'pdf') {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      doc.pipe(res);

      doc.fontSize(18).text('ERP System Report', { align: 'center' });
      doc.moveDown();
      doc.fontSize(10).text(`Generated on: ${new Date().toLocaleString()}`);
      doc.moveDown();

      doc.fontSize(14).text('Orders Summary');
      doc.fontSize(10);
      doc.text(`Total Orders: ${data.totalOrders}`);
      doc.text(`Completed Orders: ${data.completedOrders}`);
      doc.text(`Pending Orders: ${data.pendingOrders}`);
      doc.text(`Cancelled Orders: ${data.cancelledOrders}`);
      doc.text(`Total Revenue: ${data.totalRevenue}`);
      doc.text(`Average Order Value: ${data.averageOrderValue}`);
      doc.moveDown();

      doc.fontSize(14).text('Inventory Summary');
      doc.fontSize(10);
      doc.text(`Total Products: ${data.totalProducts}`);
      doc.text(`Low Stock Items: ${data.lowStockProducts.length}`);
      doc.text(`Out of Stock Items: ${data.outOfStockProducts.length}`);
      doc.text(`Total Inventory Value: ${data.totalInventoryValue}`);

      doc.end();
    }
  } catch (error) {
    console.error('exportReport error:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  exportReport
};
