import React, { useState, useRef } from 'react';
import { adminAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FiUploadCloud, FiSettings, FiCheckCircle } from 'react-icons/fi';

const AdminUpload = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [training, setTraining] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected && selected.type === 'text/csv') {
      setFile(selected);
    } else {
      toast.error('Please select a valid CSV file.');
      setFile(null);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a file first.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      setLoading(true);
      const res = await adminAPI.uploadDataset(formData);
      toast.success(res.data.message || 'Dataset uploaded and model retrained successfully!');
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload dataset.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTrain = async () => {
    try {
      setTraining(true);
      const res = await adminAPI.trainModel({});
      toast.success(res.data.message || 'Model successfully retrained!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to train model.');
      console.error(err);
    } finally {
      setTraining(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pt-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Admin Control Panel</h1>
        <p className="text-slate-500 mt-1">Manage the recommendation engine dataset and training pipeline.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Upload Panel */}
        <div className="card-glass p-8">
          <div className="flex items-center gap-3 mb-6 border-b dark:border-slate-700 pb-4">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-lg">
              <FiUploadCloud size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold dark:text-white">Upload Dataset</h2>
              <p className="text-sm text-slate-500">Upload a new goodreads standard CSV</p>
            </div>
          </div>

          <form onSubmit={handleUpload}>
            <div className="mb-6">
              <label 
                htmlFor="file-upload" 
                className="w-full h-48 border-2 border-dashed border-slate-300 dark:border-slate-600 hover:border-primary-500 rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-colors bg-slate-50 dark:bg-dark-bg hover:bg-primary-50 dark:hover:bg-primary-900/10"
              >
                <FiUploadCloud className={`text-4xl mb-3 ${file ? 'text-primary-500' : 'text-slate-400'}`} />
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {file ? file.name : 'Click to select or drag & drop CSV'}
                </span>
                <span className="text-sm text-slate-400 mt-1">Maximum size: 50MB</span>
                <input 
                  id="file-upload" 
                  type="file" 
                  accept=".csv" 
                  className="hidden" 
                  onChange={handleFileChange}
                  ref={fileInputRef}
                />
              </label>
            </div>
            
            <button 
              type="submit" 
              disabled={!file || loading}
              className="w-full btn-primary py-3 flex justify-center items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                  Uploading & Processing...
                </>
              ) : (
                'Upload and Proceed'
              )}
            </button>
          </form>
        </div>

        {/* Retrain Panel */}
        <div className="card-glass p-8 flex flex-col">
          <div className="flex items-center gap-3 mb-6 border-b dark:border-slate-700 pb-4">
            <div className="p-2 bg-amber-100 dark:bg-amber-900/30 text-amber-600 rounded-lg">
              <FiSettings size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold dark:text-white">Engine Configuration</h2>
              <p className="text-sm text-slate-500">Manual model retraining</p>
            </div>
          </div>

          <div className="flex-1">
            <p className="text-slate-600 dark:text-slate-300 mb-6">
              Manually trigger the Machine Learning pipeline to retrain the recommendation engine on the currently active dataset.
              This will recompute the TF-IDF vocabulary matrix and similarity matrices.
            </p>
            
            <ul className="space-y-3 mb-8 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-center gap-2"><FiCheckCircle className="text-green-500" /> Cleans dataset texts</li>
              <li className="flex items-center gap-2"><FiCheckCircle className="text-green-500" /> Rebuilds TF-IDF Vectorizer</li>
              <li className="flex items-center gap-2"><FiCheckCircle className="text-green-500" /> Computes Cosine Similarity</li>
              <li className="flex items-center gap-2"><FiCheckCircle className="text-green-500" /> Caches model to memory</li>
            </ul>
          </div>
          
          <button 
            onClick={handleTrain} 
            disabled={training}
            className="w-full btn-secondary py-3 flex justify-center items-center gap-2 bg-slate-800 text-white dark:bg-slate-700 hover:bg-slate-700 dark:hover:bg-slate-600 border-none print:hidden shadow-lg"
          >
            {training ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                Training ML Model...
              </>
            ) : (
              'Retrain Recommendations Engine'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminUpload;
