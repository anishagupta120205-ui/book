const express = require('express');
const router = express.Router();
const multer = require('multer');
const {
  uploadDataset,
  trainModel,
  getStats
} = require('../controllers/adminController');

// Multer Config for Temporary Uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const os = require('os');
    const path = require('path');
    const uploadDir = path.join(os.tmpdir(), 'book-uploads');
    
    // Create dir if doesn't exist
    const fs = require('fs');
    if (!fs.existsSync(uploadDir)){
        fs.mkdirSync(uploadDir);
    }
    
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, file.fieldname + '-' + Date.now() + '.csv');
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'), false);
    }
  }
});

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Administrative operations
 */

/**
 * @swagger
 * /api/admin/upload-dataset:
 *   post:
 *     summary: Upload a new dataset (CSV)
 *     tags: [Admin]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Successfully uploaded and retrained model.
 */
router.route('/upload-dataset').post(upload.single('file'), uploadDataset);

/**
 * @swagger
 * /api/admin/train-model:
 *   post:
 *     summary: Trigger manual model retrain
 *     tags: [Admin]
 *     responses:
 *       200:
 *         description: Model retraining started.
 */
router.route('/train-model').post(trainModel);

/**
 * @swagger
 * /api/admin/stats:
 *   get:
 *     summary: Get overall application statistics
 *     tags: [Admin]
 *     responses:
 *       200:
 *         description: Statistics data.
 */
router.route('/stats').get(getStats);


module.exports = router;
