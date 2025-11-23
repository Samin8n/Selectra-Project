const { createClient } = require('@supabase/supabase-js');

// Use environment variables for credentials
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testComparedTable() {
    console.log('Testing "Compared to last 30 days" table...\n');

    try {
        const { data: comparedData, error: comparedError } = await supabase
            .from('Compared to last 30 days')
            .select('*');

        if (comparedError) {
            console.log('❌ Error:', comparedError.message);
        } else {
            console.log('✅ Success! Found', comparedData.length, 'records');

            if (comparedData.length > 0) {
                console.log('\n📋 Available fields:', Object.keys(comparedData[0]));
                console.log('\n📄 All records:');
                comparedData.forEach((record, index) => {
                    console.log(`Record ${index + 1}:`, record);
                });
            } else {
                console.log('📭 Table is empty - no records found');
            }
        }
    } catch (error) {
        console.log('❌ Exception:', error.message);
    }
}

testComparedTable().then(() => {
    console.log('\nTest completed!');
    process.exit(0);
}).catch(error => {
    console.error('Test failed:', error);
    process.exit(1);
});