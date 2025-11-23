# Selectra Dashboard

A modern, responsive internal dashboard built with Next.js, Supabase, TailwindCSS, and Framer Motion.

## Features

- 🎨 **Beautiful Loading Animation**: Custom logo animation with stroke draw and pulse effects
- 📊 **Real-time Data**: Fetches live data from Supabase `cloths` table
- 📈 **Interactive Charts**: Donut chart showing high-rated vs other products
- 🎯 **Smart Metrics**: Automatic calculation of totals, high-rated products, and average ratings
- ✨ **Smooth Animations**: Framer Motion powered transitions and hover effects
- 📱 **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- 🎨 **Glassmorphism UI**: Modern glass-card design with backdrop blur effects

## Tech Stack

- **Framework**: Next.js 14 with TypeScript
- **Database**: Supabase
- **Styling**: TailwindCSS
- **Animations**: Framer Motion
- **Charts**: Recharts
- **Icons**: Font Awesome

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Create a `.env.local` file in the root directory with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Database Setup

Make sure your Supabase database has a `cloths` table with the following structure:
- `id` (string, primary key)
- `created_at` (timestamp)
- `Rating` or `rating` (numeric) - Main rating field used for calculations
- `Most popular region` or `Region` or `region` (string) - Product region (e.g., "US", "EU", "APAC")
- `Summary` or `summary` (string) - Product description
- `Variant/PPK Article Number` or similar (string) - Unique product identifier
- Other enriched fields as needed

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the dashboard.

## Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon key
4. Deploy!
   - Secrets are managed in Vercel’s dashboard, so nothing is stored in the repo.

## Project Structure

```
selectra-dashboard/
├── components/
│   ├── LoadingScreen.tsx     # Animated loading screen with logo
│   ├── SummarySection.tsx    # Stats cards and donut chart
│   └── ProductCard.tsx       # Individual product cards
├── lib/
│   └── supabaseClient.ts     # Supabase configuration and data fetching
├── pages/
│   ├── _app.tsx              # App wrapper with global styles
│   └── index.tsx             # Main dashboard page
├── styles/
│   └── globals.css           # Global styles and TailwindCSS
└── README.md
```

## Key Features Explained

### Loading Screen Integration
- Custom logo animation with stroke drawing effect
- Smooth fade-out transition when data loads
- Centered full-screen display with Framer Motion

### Data Processing
- Fetches all records from `cloths` table
- Calculates metrics: Total (Y), High-rated (X), Average rating (Avg)
- Filters products into "Best Products" (>6 rating) and "Others" (≤6 rating)

### Responsive Design
- Mobile-first approach with TailwindCSS
- Adaptive grid layouts for different screen sizes
- Touch-friendly hover effects

### Error Handling
- Graceful error states with retry functionality
- Empty state handling when no data is available
- Loading states with smooth transitions

## Customization

### Styling
- Modify `tailwind.config.js` for custom colors and animations
- Update `styles/globals.css` for global style changes
- Adjust component-specific styles in individual component files

### Data Fields
- Update field mapping in `ProductCard.tsx` for different column names
- Modify `calculateMetrics` function in `supabaseClient.ts` for different rating thresholds

### Animations
- Customize animation timing and easing in component files
- Add new animation variants in `tailwind.config.js`

## Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Other Platforms
The app can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT License - feel free to use this project for your internal dashboards!
# Selectra-Project
