const { Pool } = require('pg');

const pool = new Pool({
  connectionString: "postgresql://postgres.pfmksgrcaxhjcgehlqez:qihjo2-wUmbod-kixkyj@aws-1-ap-south-1.pooler.supabase.com:6543/postgres",
  ssl: {
    rejectUnauthorized: false
  }
});

module.exports = pool;