const mlClient = require('../utils/mlClient');
const FormData = require('form-data');
const fs = require('fs');

// @desc    Upload new dataset
// @route   POST /api/admin/upload-dataset
// @access  Admin (Public for this project)
const uploadDataset = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('No file uploaded');
    }

    // Create form data to forward the file to ML service
    const formData = new FormData();
    formData.append('file', fs.createReadStream(req.file.path), {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    const { data } = await mlClient.post('/upload-dataset', formData, {
      headers: {
        ...formData.getHeaders(),
      },
      // Increase timeout for large files and training
      timeout: 300000 // 5 minutes
    });

    // Cleanup temp file uploaded by multer
    if (req.file.path) {
      fs.unlinkSync(req.file.path);
    }

    res.json(data);
  } catch (error) {
    // Cleanup on error
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
};

// @desc    Train model
// @route   POST /api/admin/train-model
// @access  Admin (Public for this project)
const trainModel = async (req, res, next) => {
  try {
    const { filepath } = req.body;
    
    // Default to the ML service's internal default dataset or what's passed
    const requestData = filepath ? { filepath } : {};
    
    const { data } = await mlClient.post('/train-model', requestData, {
      timeout: 300000 // 5 minutes processing time
    });
    
    res.json(data);
  } catch (error) {
    next(error);
  }
};

// @desc    Get ML and system stats
// @route   GET /api/admin/stats
// @access  Admin (Public for this project)
const getStats = async (req, res, next) => {
  try {
    const [metricsRes, healthRes, authorsRes] = await Promise.all([
      mlClient.get('/metrics'),
      mlClient.get('/health'),
      mlClient.get('/author-stats')
    ]);

    res.json({
      metrics: metricsRes.data,
      health: healthRes.data,
      authors: authorsRes.data.authors
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadDataset,
  trainModel,
  getStats
};
