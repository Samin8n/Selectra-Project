import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

if (!isSupabaseConfigured) {
  console.warn('Supabase environment variables are missing; falling back to sample data.')
}

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null

// Type definitions for the Cloths table
export interface ClothRecord {
  id: string;
  created_at: string;
  [key: string]: any; // Allow for other dynamic fields
}

export interface ClothData extends Omit<ClothRecord, 'id' | 'created_at'> {
  // All fields except id and created_at
}

export interface ComparedRecord {
  id: string | number;
  created_at?: string;
  [key: string]: any;
}

export interface ComparedStatsField {
  text: string;
  trend: 'up' | 'down' | 'flat' | 'unknown';
}

export interface ComparedStats {
  productsCount: ComparedStatsField;
  bestProducts: ComparedStatsField;
  rating: ComparedStatsField;
}

export type TrendDirection = ComparedStatsField['trend'];

// Function to check if a table exists and fetch its data
export const checkTableExists = async (tableName: string) => {
  try {
    if (!supabase) {
      console.warn('Supabase client not configured; skipping table check.')
      return { exists: false, error: 'Supabase not configured' }
    }

    console.log(`Checking if table "${tableName}" exists...`);
    
    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .limit(1);

    if (error) {
      console.error(`Table "${tableName}" error:`, error.message);
      return { exists: false, error: error.message };
    }

    console.log(`Table "${tableName}" exists and accessible`);
    return { exists: true, error: null };
  } catch (error) {
    console.error(`Failed to check table "${tableName}":`, error);
    return { exists: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
};

// Function to fetch all records from the Cloths table
export const fetchClothsData = async (): Promise<ClothRecord[]> => {
  try {
    if (!supabase) {
      console.warn('Supabase not configured; returning sample cloth data.')
      return getSampleData()
    }

    console.log('Attempting to fetch data from Supabase...');
    
    const { data, error } = await supabase
      .from('Cloths')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      console.error('Error details:', error.message, error.details, error.hint);
      throw new Error(`Database error: ${error.message}`);
    }

    console.log('Fetched data:', data);
    return data || [];
  } catch (error) {
    console.error('Failed to fetch cloths data:', error);
    
    // If there's a table or connection issue, return sample data for demo
    if (error instanceof Error && (
      error.message.includes('relation') || 
      error.message.includes('does not exist') ||
      error.message.includes('permission denied') ||
      error.message.includes('schema cache') ||
      error.message.includes('Could not find the table')
    )) {
      console.log('Table does not exist, returning sample data for demo purposes...');
      return getSampleData();
    }
    
    throw error;
  }
};

// Sample data for demo purposes if database is not accessible
const getSampleData = (): ClothRecord[] => [
  {
    id: '1',
    created_at: new Date().toISOString(),
    'Variant/PPK Article Number': 'J324423-YAF005',
    Rating: 7.2,
    'Most popular region': 'US',
    Summary: "This product's search interest has shown significant growth over the past quarter, indicating strong market potential."
  },
  {
    id: '2', 
    created_at: new Date().toISOString(),
    'Variant/PPK Article Number': 'K445621-BCF112',
    Rating: 8.5,
    'Most popular region': 'EU',
    Summary: "Customer satisfaction scores are exceptionally high, with repeat purchase rates exceeding industry averages."
  },
  {
    id: '3',
    created_at: new Date().toISOString(),
    'Variant/PPK Article Number': 'L556732-XZD203',
    Rating: 9.1,
    'Most popular region': 'APAC',
    Summary: "Exceptional performance in key metrics with strong growth trajectory and positive customer feedback."
  },
  {
    id: '4',
    created_at: new Date().toISOString(),
    'Variant/PPK Article Number': 'M667843-PQL304',
    Rating: 6.0,
    'Most popular region': 'US',
    Summary: "Steady performance with moderate growth. Could benefit from targeted marketing initiatives."
  },
  {
    id: '5',
    created_at: new Date().toISOString(),
    'Variant/PPK Article Number': 'N778954-RST405',
    Rating: 5.3,
    'Most popular region': 'EU',
    Summary: "Performance has plateaued. Consider product improvements or repositioning in the market."
  },
  {
    id: '6',
    created_at: new Date().toISOString(),
    'Variant/PPK Article Number': 'O889065-TUV506',
    Rating: 4.2,
    'Most popular region': 'APAC',
    Summary: "Declining performance metrics. Requires immediate attention and potential strategy overhaul."
  }
];

// Function to fetch data from "Compared to last 30 days" table
export const fetchComparedData = async (): Promise<ComparedRecord[]> => {
  try {
    if (!supabase) {
      console.warn('Supabase not configured; skipping compared data fetch.')
      return []
    }

    console.log('Attempting to fetch data from "Compared to last 30 days" table...');
    const baseQuery = supabase
      .from('Compared to last 30 days')
      .select('*');

    // Prefer chronological ordering if the timestamp column exists, otherwise fall back to id
    let { data, error } = await baseQuery
      .order('created_at', { ascending: false })
      .limit(5);

    if (error?.message?.includes('column "compared to last 30 days.created_at" does not exist')) {
      console.warn('"Compared to last 30 days" table has no created_at column, falling back to ordering by id');
      ({ data, error } = await baseQuery
        .order('id', { ascending: false })
        .limit(5));
    }

    if (error) {
      console.error('Supabase error for "Compared to last 30 days":', error);
      throw new Error(`Database error: ${error.message}`);
    }

    console.log('Fetched data from "Compared to last 30 days":', data);
    return data || [];
  } catch (error) {
    console.error('Failed to fetch compared data:', error);
    throw error;
  }
};

const getFirstString = (record: ComparedRecord, keys: string[]): string => {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value;
    }
  }
  return '';
};

const parseTrend = (text: string): TrendDirection => {
  if (!text) {
    return 'unknown';
  }

  if (text.includes('↑') || text.toLowerCase().includes('increase') || text.toLowerCase().includes('growth')) {
    return 'up';
  }

  if (text.includes('↓') || text.toLowerCase().includes('decrease') || text.toLowerCase().includes('drop')) {
    return 'down';
  }

  if (text.includes('→') || text.toLowerCase().includes('no change') || text.toLowerCase().includes('flat')) {
    return 'flat';
  }

  return 'unknown';
};

export const toComparedStats = (records: ComparedRecord[]): ComparedStats | null => {
  if (!records || records.length === 0) {
    return null;
  }

  const record = records[0];

  const productsCountText = getFirstString(record, [
      'Products count',
      'Products_count',
      'products_count',
      'ProductsCount',
      'productsCount',
      'Products',
      'products',
    ]);
  const bestProductsText = getFirstString(record, [
      'Best products',
      'Best_products',
      'best_products',
      'BestProducts',
      'bestProducts',
      'High rated',
      'high_rated',
    ]);
  const ratingText = getFirstString(record, [
      'Rating',
      'rating',
      'Average rating',
      'average_rating',
    ]);

  return {
    productsCount: {
      text: productsCountText,
      trend: parseTrend(productsCountText),
    },
    bestProducts: {
      text: bestProductsText,
      trend: parseTrend(bestProductsText),
    },
    rating: {
      text: ratingText,
      trend: parseTrend(ratingText),
    },
  };
};

// Function to calculate dashboard metrics
export const calculateMetrics = (data: ClothRecord[]) => {
  const Y = data.length; // total records
  const X = data.filter(item => {
    const rating = item.Rating || item.rating;
    return typeof rating === 'number' && rating > 6;
  }).length; // high-rating records
  
  const totalRating = data.reduce((sum, item) => {
    const rating = item.Rating || item.rating;
    return sum + (typeof rating === 'number' ? rating : 0);
  }, 0);
  
  const Avg = Y > 0 ? totalRating / Y : 0; // average rating

  return { Y, X, Avg };
};
