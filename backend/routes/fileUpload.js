const express = require('express');
const fileUploadController = require('../controllers/fileUploadController');
const auth = require('../middleware/auth');

const router = express.Router();

// Product image upload
router.post(
  '/product-image',
  auth,
  fileUploadController.uploadProductImage,
  fileUploadController.uploadProductImageHandler
);

router.get('/product-image/:productId', auth, fileUploadController.getProductImage);

// Invoice upload
router.post(
  '/invoice',
  auth,
  fileUploadController.uploadInvoice,
  fileUploadController.uploadInvoiceHandler
);

router.get('/invoices/:orderId', auth, fileUploadController.getOrderInvoices);

// Delete invoice
router.delete('/invoice/:invoiceId', auth, fileUploadController.deleteInvoice);

module.exports = router;
