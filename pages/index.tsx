import React, { useState, useEffect, useRef } from 'react';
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

// --- Sub Components ---
// Stats Card Component
const StatsCard = ({ title, value, icon, color, animationDelay, comparedStat }: {
  title: string;
  value: string | number;
  icon: string;
  color: string;
  animationDelay: string;
  comparedStat?: ComparedStatsField;
}) => {
  const getIconColor = () => {
    switch (color) {
      case 'gradient':
        return 'gradient-bg text-white glow';
      case 'green':
        return 'bg-blue-100 text-blue-600 glow';
      case 'blue':
        return 'bg-blue-100 text-blue-600 glow';
      default:
        return 'gradient-bg text-white glow';
    }
  };

  const renderCompared = () => {
    if (!comparedStat || !comparedStat.text) {
      return null;
    }

    const arrowMatch = comparedStat.text.match(/[↑↓→↗↘]/);
    const arrow = arrowMatch ? arrowMatch[0] : null;
    const afterArrow = arrow
      ? comparedStat.text.slice(comparedStat.text.indexOf(arrow) + arrow.length).trimStart()
      : comparedStat.text;

    const colorClass = comparedStat.trend === 'up'
      ? 'text-blue-600'
      : comparedStat.trend === 'down'
        ? 'text-red-600'
        : 'text-slate-600';

    if (arrow) {
      return (
        <div className="mt-2 text-[0.95rem] font-medium text-slate-600 flex items-center gap-1">
          <span className={`font-semibold ${colorClass}`}>{arrow}</span>
          <span>{afterArrow}</span>
        </div>
      );
    }

    return (
      <div className={`mt-2 text-[0.95rem] font-medium ${colorClass}`}>{afterArrow}</div>
    );
  };

  return (
    <div className={`stats-card glass-card full-transparent rounded-2xl p-5 fade-in ${animationDelay}`}>
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <p className="text-slate-600 text-[1.05rem] leading-tight">{title}</p>
          <div className="mt-1">
            <h3 className="text-[2.1rem] font-bold text-slate-800">{value}</h3>
            {renderCompared()}
          </div>
        </div>
        <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${getIconColor()}`}>
          <i className={`fas fa-${icon} text-xl`}></i>
        </div>
      </div>
    </div>
  );
};

// Product Card Component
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

// Product Section Component
const ProductSection = ({ title, icon, iconColor, badgeText, badgeColor, products, type }: {
  title: string;
  icon: string;
  iconColor: string;
  badgeText: string;
  badgeColor: string;
  products: ClothRecord[];
  type: 'high-rated' | 'others';
}) => {
  const INITIAL_LIMIT = 6;
  
  console.log(`${title} - Products to display:`, products.length, products);

  if (products.length === 0) return null;

  const displayedProducts = products.slice(0, INITIAL_LIMIT);
  const hasMore = products.length > INITIAL_LIMIT;

  return (
    <div className="mb-8 fade-in">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-slate-800 flex items-center">
          <i className={`fas fa-${icon} ${iconColor} mr-2`}></i>
          {title}
        </h2>
        <span className={`${badgeColor} text-sm font-medium px-3 py-1 rounded-full`}>
          {badgeText}
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayedProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      {hasMore && (
        <div className="flex justify-center mt-6">
          <a
            href={`/products?type=${type}`}
            className="inline-flex items-center px-6 py-3 bg-white border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50 hover:border-slate-400 transition-all duration-200 shadow-sm hover:shadow-md"
          >
            <i className="fas fa-external-link-alt mr-2"></i>
            Show All ({products.length} total)
          </a>
        </div>
      )}
    </div>
  );
};

// --- Main App Component ---
const Dashboard: React.FC = () => {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<any>(null);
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
        await new Promise(resolve => setTimeout(resolve, 2000));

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

  useEffect(() => {
    // Function to initialize the Chart.js donut chart
    const initChart = () => {
      if (chartRef.current && (window as any).Chart && !state.loading) {
        const ctx = chartRef.current.getContext('2d');
        if (!ctx) return;

        // Destroy previous chart instance if exists
        if (chartInstance.current) {
          chartInstance.current.destroy();
        }

        // Chart data - using simple colors
        const data = {
          labels: ['High Rating', 'Others'],
          datasets: [{
            data: [state.metrics.X, state.metrics.Y - state.metrics.X],
            backgroundColor: [
              '#3b82f6', // blue-500 for High Rating
              '#D1D5DB'  // gray-300 for Others
            ],
            borderWidth: 0,
            hoverOffset: 0
          }]
        };

        // Chart configuration - no hover effects or tooltips
        const config = {
          type: 'doughnut',
          data: data,
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
              legend: { display: false },
              tooltip: { enabled: false } // Disable tooltips completely
            },
            animation: {
              animateScale: true,
              animateRotate: true,
              duration: 1000,
              easing: 'easeOutQuart'
            },
            hover: { mode: null }, // Disable hover effects
            events: [] // Disable all events including hover
          }
        };

        chartInstance.current = new (window as any).Chart(ctx, config);
      }
    };

    // --- Dynamic Script Loading ---
    // Load Chart.js dynamically if not already present
    if (!(window as any).Chart) {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/chart.js@3.9.1/dist/chart.min.js';
      script.onload = initChart;
      document.head.appendChild(script);
    } else {
      initChart();
    }

    // Cleanup function: destroy the chart instance on component unmount
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [state.loading, state.metrics]);

  // Separate products into high-rated and others, sorted by rating (highest first)
  const highRatedProducts = state.data
    .filter(item => {
      const rating = item.Rating !== undefined ? item.Rating : item.rating;
      return typeof rating === 'number' && rating > 6;
    })
    .sort((a, b) => {
      const ratingA = a.Rating !== undefined ? a.Rating : a.rating;
      const ratingB = b.Rating !== undefined ? b.Rating : b.rating;
      return (ratingB || 0) - (ratingA || 0); // Sort descending (highest first)
    });

  const otherProducts = state.data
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

  // Function to get compared text for each metric
  const getComparedStat = (metricType: 'total' | 'highRated' | 'avgRating'): ComparedStatsField | null => {
    if (state.loading || !state.comparedStats) {
      return null;
    }

    let stat: ComparedStatsField | null = null;
    switch (metricType) {
      case 'total':
        stat = state.comparedStats.productsCount;
        break;
      case 'highRated':
        stat = state.comparedStats.bestProducts;
        break;
      case 'avgRating':
        stat = state.comparedStats.rating;
        break;
      default:
        stat = null;
    }

    console.log(`Compared stat for ${metricType}:`, stat);
    return stat;
  };

  // Debug logging
  console.log('Total data:', state.data.length);
  console.log('High rated products:', highRatedProducts.length, highRatedProducts);
  console.log('Other products:', otherProducts.length, otherProducts);
  console.log('Ratings in data:', state.data.map(item => ({ id: item.id, rating: item.Rating })));
  console.log('Compared stats:', state.comparedStats);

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

      {/* Main Dashboard UI */}
      {!state.loading && (
        <div className="min-h-screen p-4 md:p-6">
          <Navigation />

          <div className="max-w-7xl mx-auto">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <StatsCard
                title="Total Products"
                value={state.metrics.Y}
                icon="boxes"
                color="blue"
                animationDelay="stagger-1"
                comparedStat={getComparedStat('total') ?? undefined}
              />
              <StatsCard
                title="High Rated"
                value={state.metrics.X}
                icon="star"
                color="blue"
                animationDelay="stagger-2"
                comparedStat={getComparedStat('highRated') ?? undefined}
              />
              <StatsCard
                title="Avg. Rating"
                value={state.metrics.Avg.toFixed(1)}
                icon="chart-line"
                color="blue"
                animationDelay="stagger-3"
                comparedStat={getComparedStat('avgRating') ?? undefined}
              />
            </div>
            


            {/* Top Section: Chart and Summary */}
            <section className="glass-card full-transparent rounded-2xl p-6 mb-8 fade-in stagger-4">
              <div className="flex flex-col lg:flex-row justify-between items-center">
                <div className="mb-6 lg:mb-0 lg:mr-8 slide-in-left">
                  <h2 className="text-xl font-semibold text-slate-800 mb-2 section-title">Product Potential Summary</h2>
                  <div className="text-4xl font-bold text-slate-800 mb-2">
                    {state.metrics.X} <span className="text-lg font-normal text-slate-600">/ {state.metrics.Y} potential</span>
                  </div>
                  <p className="text-slate-600 max-w-md">
                    High-rated products represent the best opportunities for growth and investment. Focus on these for maximum ROI.
                  </p>
                </div>

                {/* Donut Chart */}
                <div className="relative">
                  <div className="chart-container floating">
                    <canvas ref={chartRef} id="donutChart"></canvas>
                    <div className="chart-center-text">
                      <div className="text-2xl font-bold text-gray-800">{state.metrics.X}/{state.metrics.Y}</div>
                      <div className="text-sm text-gray-500">High Rated</div>
                    </div>
                  </div>

                  {/* Legend */}
                  <div className="flex justify-center mt-6 space-x-6">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>
                      <span className="text-sm text-gray-600">High Rating ({state.metrics.X})</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-gray-400 mr-2"></div>
                      <span className="text-sm text-gray-600">Others ({state.metrics.Y - state.metrics.X})</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Bottom Sections: Product Lists */}
            <section>
              <ProductSection
                title="Best Products"
                icon="crown"
                iconColor="text-yellow-500"
                badgeText={`${highRatedProducts.length} products`}
                badgeColor="bg-blue-100 text-blue-800"
                products={highRatedProducts}
                type="high-rated"
              />

              <ProductSection
                title="Others"
                icon="chart-line"
                iconColor="text-orange-500"
                badgeText={`${otherProducts.length} products`}
                badgeColor="bg-slate-100 text-slate-800"
                products={otherProducts}
                type="others"
              />
            </section>
          </div>
        </div>
      )}
    </>
  );
};

export default Dashboard;
