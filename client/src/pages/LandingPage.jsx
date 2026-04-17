import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiBookOpen, FiStar, FiTrendingUp } from 'react-icons/fi';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-primary-50 dark:from-dark-bg dark:to-dark-surface overflow-hidden">
      {/* Navbar */}
      <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
        <div className="text-2xl font-bold text-primary-600 dark:text-primary-400 flex items-center gap-2">
          <FiBookOpen />
          BookSense
        </div>
        <div className="space-x-4">
          <Link to="/search" className="text-slate-600 dark:text-slate-300 hover:text-primary-600">Browse</Link>
          <Link to="/dashboard" className="btn-primary">Go to App</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container mx-auto px-6 pt-20 pb-32 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-8">
            Discover your next <br className="hidden md:block"/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-blue-500">
              favorite book
            </span>
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-400 mb-12 max-w-2xl mx-auto">
            An intelligent, multi-genre book recommendation engine built using advanced text analysis, cosine similarity, and hybrid filtering.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/recommend" className="btn-primary px-8 py-4 text-lg flex items-center justify-center gap-2">
              Get Recommendations <FiArrowRight />
            </Link>
            <Link to="/search" className="btn-secondary px-8 py-4 text-lg">
              Explore Library
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Features */}
      <div className="container mx-auto px-6 py-20">
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { icon: <FiCompass size={32} />, title: "AI-Powered", desc: "Uses TF-IDF Vectorization to analyze plots and descriptions." },
            { icon: <FiStar size={32} />, title: "Hybrid Engine", desc: "Combines content similarity with real reader ratings and popularity." },
            { icon: <FiTrendingUp size={32} />, title: "Rich Analytics", desc: "Explore reading trends, top genres, and author statistics dynamically." }
          ].map((feature, i) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.2 }}
              viewport={{ once: true }}
              key={i}
              className="card-glass p-8 text-center"
            >
              <div className="w-16 h-16 mx-auto bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-2xl flex items-center justify-center mb-6">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-3 dark:text-white">{feature.title}</h3>
              <p className="text-slate-600 dark:text-slate-400">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Decorative blobs */}
      <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-primary-400/20 rounded-full blur-3xl" />
      <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-blue-400/20 rounded-full blur-3xl" />
    </div>
  );
};

export default LandingPage;
