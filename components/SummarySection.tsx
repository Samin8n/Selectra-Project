import React from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface SummarySectionProps {
  Y: number; // total records
  X: number; // high-rating records
  Avg: number; // average rating
}

// Stats Card Component
const StatsCard = ({ title, value, icon, color, animationDelay }: {
  title: string;
  value: string | number;
  icon: string;
  color: string;
  animationDelay: string;
}) => {
  const getIconColor = () => {
    switch(color) {
      case 'gradient':
        return 'bg-gradient-to-r from-primary to-accent text-white';
      case 'green':
        return 'bg-blue-100 text-blue-600';
      case 'blue':
        return 'bg-blue-100 text-blue-600';
      default:
        return 'bg-gradient-to-r from-primary to-accent text-white';
    }
  };

  return (
    <motion.div
      className={`glass-card rounded-2xl p-6 ${animationDelay}`}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      whileHover={{ 
        y: -2,
        transition: { duration: 0.2 }
      }}
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="text-slate-600 text-[1.05rem] font-medium leading-tight">{title}</p>
          <h3 className="text-[2.1rem] font-bold text-slate-800 mt-1">{value}</h3>
        </div>
        <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${getIconColor()}`}>
          <i className={`fas fa-${icon} text-xl`}></i>
        </div>
      </div>
    </motion.div>
  );
};

const SummarySection: React.FC<SummarySectionProps> = ({ Y, X, Avg }) => {
  // Chart data for the donut chart
  const chartData = [
    { name: 'High Rating', value: X, color: '#3b82f6' },
    { name: 'Others', value: Y - X, color: '#cbd5e1' }
  ];

  const CustomCell = ({ fill }: { fill: string }) => (
    <Cell fill={fill} />
  );

  return (
    <>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatsCard 
          title="Total Products" 
          value={Y} 
          icon="boxes" 
          color="gradient" 
          animationDelay="stagger-1"
        />
        <StatsCard
          title="High Rated"
          value={X}
          icon="star"
          color="blue"
          animationDelay="stagger-2"
        />
        <StatsCard 
          title="Avg. Rating" 
          value={Avg.toFixed(1)} 
          icon="chart-line" 
          color="blue" 
          animationDelay="stagger-3"
        />
      </div>
      
      {/* Chart and Summary Section */}
      <motion.section 
        className="glass-card rounded-2xl p-6 mb-8"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut", delay: 0.4 }}
      >
        <div className="flex flex-col lg:flex-row justify-between items-center">
          <motion.div 
            className="mb-6 lg:mb-0 lg:mr-8"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.5 }}
          >
            <h2 className="text-xl font-semibold text-slate-800 mb-2 relative pb-2 after:absolute after:bottom-0 after:left-0 after:w-12 after:h-0.5 after:bg-gradient-to-r after:from-primary after:to-accent after:rounded">
              Product Potential Summary
            </h2>
            <div className="text-4xl font-bold text-slate-800 mb-2">
              {X} <span className="text-lg font-normal text-slate-600">/ {Y} potential</span>
            </div>
            <p className="text-slate-600 max-w-md">
              High-rated products represent the best opportunities for growth and investment. Focus on these for maximum ROI.
            </p>
          </motion.div>
          
          {/* Donut Chart */}
          <div className="relative">
            <div className="w-64 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <CustomCell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              
              {/* Center text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <div className="text-3xl font-bold text-slate-800">{X}/{Y}</div>
                <div className="text-sm text-slate-600 font-medium">Potential</div>
              </div>
            </div>
            
            {/* Legend */}
            <div className="flex justify-center mt-6 space-x-6">
              <div className="flex items-center">
                <div className="w-4 h-4 rounded-full bg-gradient-to-r from-blue-400 to-blue-500 mr-2"></div>
                <span className="text-sm font-medium text-slate-700">High Rating ({X})</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 rounded-full bg-gradient-to-r from-slate-400 to-slate-500 mr-2"></div>
                <span className="text-sm font-medium text-slate-700">Others ({Y - X})</span>
              </div>
            </div>
          </div>
        </div>
      </motion.section>
    </>
  );
};

export default SummarySection;
