import Link from 'next/link';

const Navigation = () => {
  return (
    <nav className="navbar glass-card full-transparent rounded-2xl mb-8 p-4 flex justify-between items-center fade-in">
      <div className="flex items-center">
        <div className="mr-4">
          <div className="w-12 h-12 rounded-xl bg-white/30 backdrop-blur flex items-center justify-center p-2">
            <img
              src="/logo.svg"
              alt="Selectra Logo"
              className="w-full h-full object-contain"
            />
          </div>
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Selectra</h1>
          <p className="text-slate-600 text-sm">Product Performance Dashboard</p>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;