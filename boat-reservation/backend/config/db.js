const oracledb = require('oracledb');

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
oracledb.fetchAsString = [oracledb.CLOB];

let pool;

const connectDB = async () => {
  try {
    pool = await oracledb.createPool({
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      connectString: process.env.DB_CONNECT_STRING,
      poolMin: 2,
      poolMax: 10,
      poolIncrement: 1,
    });
    console.log('✅ Oracle DB connected successfully');
  } catch (err) {
    console.error('❌ Oracle DB connection failed:', err.message);
    process.exit(1);
  }
};

const getConnection = async () => {
  return await pool.getConnection();
};

const execute = async (sql, binds = [], opts = {}) => {
  let connection;
  try {
    connection = await pool.getConnection();
    const result = await connection.execute(sql, binds, {
      autoCommit: true,
      ...opts,
    });
    return result;
  } catch (err) {
    console.error('❌ SQL Error:', err.message);
    console.error('   SQL:', sql.slice(0, 200));
    console.error('   Binds:', JSON.stringify(binds));
    throw err;
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = { connectDB, getConnection, execute };
