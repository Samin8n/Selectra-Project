import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { LoadingScreen } from '../components/LoadingScreen';
import Navigation from '../components/Navigation';
import {
  fetchClothsData,
  calculateMetrics,
  ClothRecord,
  fetchComparedData,
  ComparedStats,
  ComparedStatsField,
  toComparedStats,
} from '../lib/supabaseClient';

interface DashboardState {
  loading: boolean;
  data: ClothRecord[];
  error: string | null;
  metrics: {
    Y: number;
    X: number;
    Avg: number;
  };
  comparedStats: ComparedStats | null;
}

// Product Card Component (same as in index.tsx but with link to individual page)
const ProductCard = ({ product }: { product: ClothRecord }) => {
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

  const getRegionIcon = (region: string) => {
    return 'fa-globe';
  };

  return (
    <Link href={`/product/${product.id}`} className="block">
      <div className={`glass-card full-transparent rounded-xl p-5 card-hover border-l-4 ${getBorderColor()} cursor-pointer transition-transform duration-200 hover:scale-[1.02]`}>
        <div className="flex justify-between items-start mb-3">
          <span className="font-mono text-sm bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg font-medium">
            {code}
          </span>
          <span className={`rating-badge ${getRatingClass()}`}>
            <i className="fas fa-star mr-1"></i> {rating}
          </span>
        </div>
        <div className="mb-3 flex items-center">
          <span className="inline-flex items-center bg-slate-100 text-slate-700 text-xs px-3 py-1.5 rounded-lg font-medium">
            <i className={`fas ${getRegionIcon(region)} mr-1.5`}></i> Region: {region}
          </span>
        </div>
        <p className="text-slate-600 text-sm mb-4">{description}</p>
      </div>
    </Link>
  );
};

const ProductsPage: React.FC = () => {
  const router = useRouter();
  const { type } = router.query;
  const [state, setState] = useState<DashboardState>({
    loading: true,
    data: [],
    error: null,
    metrics: { Y: 0, X: 0, Avg: 0 },
    comparedStats: null
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setState(prev => ({ ...prev, loading: true, error: null }));

        let comparedStats: ComparedStats | null = null;
        
        // Try to fetch data from "Compared to last 30 days" table directly
        try {
          console.log('Attempting to fetch compared data...');
          const comparedData = await fetchComparedData();
          comparedStats = toComparedStats(comparedData);
          console.log('Successfully fetched from "Compared to last 30 days":', comparedData.length, 'records');
          console.log('Compared data:', comparedData);
          console.log('Parsed compared stats:', comparedStats);
        } catch (comparedError) {
          console.log('Could not fetch from "Compared to last 30 days":', comparedError);
        }

        // Fetch data from Supabase
        const data = await fetchClothsData();

        // Calculate metrics
        const metrics = calculateMetrics(data);

        // Add a small delay to show the loading animation
        await new Promise(resolve => setTimeout(resolve, 1000));

        setState({
          loading: false,
          data,
          error: null,
          metrics,
          comparedStats
        });
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
        setState(prev => ({
          ...prev,
          loading: false,
          error: error instanceof Error ? error.message : 'Failed to load data'
        }));
      }
    };

    loadData();
  }, []);

  // Filter products based on type
  let products: ClothRecord[] = [];
  let title = '';
  let icon = '';
  let iconColor = '';
  let badgeColor = '';

  if (!state.loading && state.data.length > 0) {
    if (type === 'high-rated') {
      title = 'Best Products';
      icon = 'crown';
      iconColor = 'text-yellow-500';
      badgeColor = 'bg-blue-100 text-blue-800';
      products = state.data
        .filter(item => {
          const rating = item.Rating !== undefined ? item.Rating : item.rating;
          return typeof rating === 'number' && rating > 6;
        })
        .sort((a, b) => {
          const ratingA = a.Rating !== undefined ? a.Rating : a.rating;
          const ratingB = b.Rating !== undefined ? b.Rating : b.rating;
          return (ratingB || 0) - (ratingA || 0); // Sort descending (highest first)
        });
    } else if (type === 'others') {
      title = 'Others';
      icon = 'chart-line';
      iconColor = 'text-orange-500';
      badgeColor = 'bg-slate-100 text-slate-800';
      products = state.data
        .filter(item => {
          const rating = item.Rating !== undefined ? item.Rating : item.rating;
          // Show all products with valid ratings (including 0)
          return typeof rating === 'number' && rating <= 6;
        })
        .sort((a, b) => {
          const ratingA = a.Rating !== undefined ? a.Rating : a.rating;
          const ratingB = b.Rating !== undefined ? b.Rating : b.rating;
          return (ratingB || 0) - (ratingA || 0); // Sort descending (highest first)
        });
    } else {
      // Default to all products if no type specified or unknown type
      title = 'All Products';
      icon = 'boxes';
      iconColor = 'text-blue-500';
      badgeColor = 'bg-blue-100 text-blue-800';
      products = state.data;
    }
  }

  // Error State
  if (state.error) {
    return (
      <div className="min-h-screen p-4 md:p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="glass-card full-transparent rounded-2xl p-8 max-w-md">
            <i className="fas fa-exclamation-triangle text-4xl text-red-500 mb-4"></i>
            <h1 className="text-2xl font-bold text-slate-800 mb-3">
              Error Loading Data
            </h1>
            <p className="text-slate-600 mb-6">
              {state.error}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 gradient-bg text-white rounded-lg font-medium hover:opacity-90 transition-opacity"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // No Data State
  if (!state.loading && state.data.length === 0) {
    return (
      <div className="min-h-screen p-4 md:p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="glass-card full-transparent rounded-2xl p-8 max-w-md">
            <i className="fas fa-inbox text-4xl text-slate-400 mb-4"></i>
            <h1 className="text-2xl font-bold text-slate-800 mb-3">
              No Data Available
            </h1>
            <p className="text-slate-600">
              No products found in the database. Please add some data to get started.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Loading Screen */}
      <LoadingScreen loading={state.loading} />

      {/* Main Products UI */}
      {!state.loading && (
        <div className="min-h-screen p-4 md:p-6">
          <Navigation />

          <div className="max-w-7xl mx-auto">
            {/* Product Section Header */}
            <div className="mb-8 fade-in">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold text-slate-800 flex items-center">
                  <i className={`fas fa-${icon} ${iconColor} mr-3`}></i>
                  {title}
                </h2>
                <span className={`${badgeColor} text-sm font-medium px-3 py-1.5 rounded-full`}>
                  {products.length} products
                </span>
              </div>

              {/* Back Button */}
              <div className="mb-6">
                <button
                  onClick={() => router.back()}
                  className="inline-flex items-center px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50 hover:border-slate-400 transition-all duration-200"
                >
                  <i className="fas fa-arrow-left mr-2"></i>
                  Back to Dashboard
                </button>
              </div>

              {/* Product Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProductsPage;