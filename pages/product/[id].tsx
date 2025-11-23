import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { LoadingScreen } from '../../components/LoadingScreen';
import Navigation from '../../components/Navigation';
import {
  fetchClothsData,
  ClothRecord,
} from '../../lib/supabaseClient';

interface ProductPageProps {
  product: ClothRecord | null;
  loading: boolean;
  error: string | null;
}

const ProductDetailPage: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;
  const [state, setState] = useState<ProductPageProps>({
    product: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!id) return;

    const fetchProduct = async () => {
      try {
        setState({
          product: null,
          loading: true,
          error: null,
        });

        const data = await fetchClothsData();
        const product = data.find(p => p.id.toString() === id);

        if (!product) {
          setState({
            product: null,
            loading: false,
            error: 'Product not found',
          });
          return;
        }

        setState({
          product,
          loading: false,
          error: null,
        });
      } catch (error) {
        console.error('Failed to load product:', error);
        setState({
          product: null,
          loading: false,
          error: error instanceof Error ? error.message : 'Failed to load product',
        });
      }
    };

    fetchProduct();
  }, [id]);

  if (state.loading) {
    return <LoadingScreen loading={true} />;
  }

  if (state.error) {
    return (
      <div className="min-h-screen p-4 md:p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="glass-card full-transparent rounded-2xl p-8 max-w-md">
            <i className="fas fa-exclamation-triangle text-4xl text-red-500 mb-4"></i>
            <h1 className="text-2xl font-bold text-slate-800 mb-3">
              {state.error}
            </h1>
            <button
              onClick={() => router.push('/')}
              className="px-6 py-2 bg-white/30 backdrop-blur-sm border border-white/50 rounded-lg text-slate-700 font-medium hover:bg-white/50 transition-all duration-200"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!state.product) {
    return (
      <div className="min-h-screen p-4 md:p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="glass-card full-transparent rounded-2xl p-8 max-w-md">
            <i className="fas fa-exclamation-triangle text-4xl text-red-500 mb-4"></i>
            <h1 className="text-2xl font-bold text-slate-800 mb-3">
              Product not found
            </h1>
            <button
              onClick={() => router.push('/')}
              className="px-6 py-2 bg-white/30 backdrop-blur-sm border border-white/50 rounded-lg text-slate-700 font-medium hover:bg-white/50 transition-all duration-200"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const product = state.product;
  
  // Get rating value (handle both 'Rating' and 'rating' field names)
  const rating = product.Rating !== undefined ? product.Rating : (product.rating !== undefined ? product.rating : 0);
  
  // Get region value - using "Most popular region" from your data
  const region = product['Most popular region'] || product.Region || product.region || 'Unknown';

  // Get summary/description
  const description = product.Summary || product.summary || product.Description || product.description || 'No description available';

  // Get article number (handle various field names)
  const code = product['Variant/PPK Article Number'] ||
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
    if (rating >= 7) return 'border-blue-500';
    if (rating >= 6) return 'border-yellow-500';
    return 'border-red-500';
  };

  // Function to format date from ISO string to [Month] [Day], [Year] format
  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      const options: Intl.DateTimeFormatOptions = {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      };
      return date.toLocaleDateString('en-US', options);
    } catch (error) {
      return dateString; // Return original string if parsing fails
    }
  };

  // Get all available fields to display in the detailed view
  const productFields: { label: string; value: string | number }[] = [];

  Object.entries(product).forEach(([key, value]) => {
    if (key !== 'id' && typeof value !== 'object' && value !== null) {
      // Format the label by capitalizing and converting snake_case to normal text
      let label = key
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, str => str.toUpperCase())
        .replace(/_/g, ' ');

      // Rename 'Created at' to 'Last Searched'
      if (key === 'created_at') {
        label = 'Last Searched';
      }

      if (value !== undefined && value !== '') {
        // Format date fields specially
        let displayValue = value;
        if (key === 'created_at' && typeof value === 'string') {
          displayValue = formatDate(value);
        }
        productFields.push({ label, value: displayValue });
      }
    }
  });

  return (
    <div className="min-h-screen p-4 md:p-6 bg-transparent">
      <Navigation />

      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <div className="mb-6">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center px-4 py-2 bg-transparent backdrop-blur-sm border border-transparent rounded-lg text-slate-700 font-medium hover:bg-white/30 hover:border-white/30 transition-all duration-200"
          >
            <i className="fas fa-arrow-left mr-2"></i>
            Back to Products
          </button>
        </div>

        {/* Product Detail Card */}
        <div className={`glass-card full-transparent rounded-2xl p-8 mb-8 border-l-8 ${getBorderColor()}`}>
          <div className="flex flex-col md:flex-row justify-between items-start mb-6">
            <div>
              <div className="flex items-center mb-2">
                <span className="font-mono text-lg bg-blue-50/30 text-blue-700 px-3 py-1.5 rounded-lg font-medium mr-3">
                  {code}
                </span>
                <span className={`text-xl font-bold px-3 py-1 rounded-lg ${getRatingClass()}`}>
                  <i className="fas fa-star mr-1"></i> {rating}
                </span>
              </div>
              <h1 className="text-3xl font-bold text-slate-800 mb-2">Product Details</h1>
              <div className="inline-flex items-center bg-slate-100/30 text-slate-700 text-sm px-3 py-1.5 rounded-lg font-medium">
                <i className="fas fa-globe mr-1.5"></i> Region: {region}
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-semibold text-slate-800 mb-3">Description</h2>
            <p className="text-slate-600 text-lg leading-relaxed">{description}</p>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-semibold text-slate-800 mb-4">Product Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {productFields.map((field, index) => (
                <div key={index} className="bg-transparent backdrop-blur-sm rounded-lg p-4">
                  <div className="text-slate-600 text-sm font-medium">{field.label}</div>
                  <div className="text-slate-800 font-semibold">{String(field.value)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;