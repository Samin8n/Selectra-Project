import React from 'react';
import { motion } from 'framer-motion';
import { ClothRecord } from '../lib/supabaseClient';

interface ProductCardProps {
  product: ClothRecord;
  index: number;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, index }) => {
  // Get rating value (handle both 'Rating' and 'rating' field names)
  const rating = product.Rating || product.rating || 0;
  
  // Get region value
  const region = product['Most popular region'] || product.Region || product.region || 'Unknown';
  
  // Get summary/description
  const summary = product.Summary || product.summary || product.Description || product.description || 'No description available';
  
  // Get article number (handle various field names)
  const articleNumber = product['Variant/PPK Article Number'] || 
                       product['PPK Article Number'] || 
                       product.ArticleNumber || 
                       product.articleNumber ||
                       product.Code || 
                       product.code ||
                       `ID-${product.id}`;

  const getRatingClass = () => {
    if (rating >= 7) return 'rating-high';
    if (rating >= 6) return 'rating-medium';
    return 'rating-low';
  };

  const getBorderColor = () => {
    if (rating >= 7) return 'border-l-blue-500';
    if (rating >= 6) return 'border-l-yellow-500';
    return 'border-l-red-500';
  };

  const getRegionIcon = (region: string) => {
    return 'fa-globe';
  };

  return (
    <motion.div
      className={`glass-card rounded-xl p-5 border-l-4 ${getBorderColor()} transition-all duration-300 hover:shadow-xl`}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.6, 
        ease: "easeOut",
        delay: index * 0.1 
      }}
      whileHover={{ 
        y: -2,
        transition: { duration: 0.2 }
      }}
    >
      <div className="flex justify-between items-start mb-3">
        <span className="font-mono text-sm bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg font-medium">
          {articleNumber}
        </span>
        <span className={`rating-badge ${getRatingClass()} inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold`}>
          <i className="fas fa-star mr-1"></i> {rating}
        </span>
      </div>
      
      <div className="mb-3 flex items-center">
        <span className="inline-flex items-center bg-slate-100 text-slate-700 text-xs px-3 py-1.5 rounded-lg font-medium">
          <i className={`fas ${getRegionIcon(region)} mr-1.5`}></i> Region: {region}
        </span>
      </div>
      
      <p className="text-slate-600 text-sm mb-4 line-clamp-3">
        {summary}
      </p>
      
      {/* Display other enriched fields (excluding id, created_at, and main fields) */}
      <div className="space-y-2">
        {Object.entries(product)
          .filter(([key, value]) => 
            !['id', 'created_at', 'Rating', 'rating', 'Most popular region', 'Region', 'region', 'Summary', 'summary', 'Description', 'description', 'Variant/PPK Article Number', 'PPK Article Number', 'ArticleNumber', 'articleNumber', 'Code', 'code'].includes(key) &&
            value !== null && 
            value !== undefined && 
            value !== ''
          )
          .slice(0, 3) // Limit to first 3 additional fields to avoid clutter
          .map(([key, value]) => (
            <div key={key} className="flex justify-between text-xs">
              <span className="text-slate-500 capitalize">
                {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:
              </span>
              <span className="text-slate-700 font-medium">
                {typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value)}
              </span>
            </div>
          ))
        }
      </div>
    </motion.div>
  );
};

export default ProductCard;
