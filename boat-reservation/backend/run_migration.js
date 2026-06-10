require('dotenv').config();
const oracledb = require('oracledb');

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

const tables = {
  USERS: [
    { name: 'FULL_NAME', sql: 'ADD full_name VARCHAR2(100) NOT NULL' },
    { name: 'EMAIL', sql: 'ADD email VARCHAR2(150) UNIQUE NOT NULL' },
    { name: 'PASSWORD_HASH', sql: 'ADD password_hash VARCHAR2(255) NOT NULL' },
    { name: 'PHONE', sql: 'ADD phone VARCHAR2(20)' },
    { name: 'ROLE', sql: 'ADD role VARCHAR2(10) DEFAULT \'customer\'' },
    { name: 'IS_VERIFIED', sql: 'ADD is_verified NUMBER(1) DEFAULT 0' },
    { name: 'IS_BANNED', sql: 'ADD is_banned NUMBER(1) DEFAULT 0' },
    { name: 'PROFILE_PIC', sql: 'ADD profile_pic VARCHAR2(255)' },
    { name: 'VERIFY_TOKEN', sql: 'ADD verify_token VARCHAR2(255)' },
    { name: 'RESET_TOKEN', sql: 'ADD reset_token VARCHAR2(255)' },
    { name: 'RESET_EXPIRES', sql: 'ADD reset_expires DATE' },
    { name: 'UPDATED_AT', sql: 'ADD updated_at DATE DEFAULT SYSDATE' },
  ],
  BOATS: [
    { name: 'NAME', sql: 'ADD name VARCHAR2(100) NOT NULL' },
    { name: 'BOAT_TYPE', sql: 'ADD boat_type VARCHAR2(50)' },
    { name: 'CAPACITY', sql: 'ADD capacity NUMBER NOT NULL' },
    { name: 'PRICE_PER_HOUR', sql: 'ADD price_per_hour NUMBER(10,2) NOT NULL' },
    { name: 'LOCATION', sql: 'ADD location VARCHAR2(200)' },
    { name: 'DESCRIPTION', sql: 'ADD description CLOB' },
    { name: 'IMAGE_URL', sql: 'ADD image_url VARCHAR2(255)' },
    { name: 'STATUS', sql: 'ADD status VARCHAR2(15) DEFAULT \'active\'' },
    { name: 'AVG_RATING', sql: 'ADD avg_rating NUMBER(3,2) DEFAULT 0' },
    { name: 'TOTAL_REVIEWS', sql: 'ADD total_reviews NUMBER DEFAULT 0' },
    { name: 'UPDATED_AT', sql: 'ADD updated_at DATE DEFAULT SYSDATE' },
  ],
  RESERVATIONS: [
    { name: 'USER_ID', sql: 'ADD user_id NUMBER NOT NULL' },
    { name: 'BOAT_ID', sql: 'ADD boat_id NUMBER NOT NULL' },
    { name: 'START_DATETIME', sql: 'ADD start_datetime DATE NOT NULL' },
    { name: 'END_DATETIME', sql: 'ADD end_datetime DATE NOT NULL' },
    { name: 'DURATION_HOURS', sql: 'ADD duration_hours NUMBER(5,2)' },
    { name: 'PASSENGERS', sql: 'ADD passengers NUMBER NOT NULL' },
    { name: 'TOTAL_AMOUNT', sql: 'ADD total_amount NUMBER(10,2) NOT NULL' },
    { name: 'STATUS', sql: 'ADD status VARCHAR2(15) DEFAULT \'pending\'' },
    { name: 'CANCEL_REASON', sql: 'ADD cancel_reason VARCHAR2(500)' },
    { name: 'UPDATED_AT', sql: 'ADD updated_at DATE DEFAULT SYSDATE' },
  ],
  PAYMENTS: [
    { name: 'RESERVATION_ID', sql: 'ADD reservation_id NUMBER NOT NULL' },
    { name: 'USER_ID', sql: 'ADD user_id NUMBER NOT NULL' },
    { name: 'AMOUNT', sql: 'ADD amount NUMBER(10,2) NOT NULL' },
    { name: 'METHOD', sql: 'ADD method VARCHAR2(30) DEFAULT \'cash\'' },
    { name: 'STATUS', sql: 'ADD status VARCHAR2(15) DEFAULT \'pending\'' },
    { name: 'TRANSACTION_ID', sql: 'ADD transaction_id VARCHAR2(100)' },
    { name: 'PAID_AT', sql: 'ADD paid_at DATE' },
  ],
  REVIEWS: [
    { name: 'USER_ID', sql: 'ADD user_id NUMBER NOT NULL' },
    { name: 'BOAT_ID', sql: 'ADD boat_id NUMBER NOT NULL' },
    { name: 'RESERVATION_ID', sql: 'ADD reservation_id NUMBER' },
    { name: 'RATING', sql: 'ADD rating NUMBER(1) NOT NULL' },
    { name: 'REVIEW_COMMENT', sql: 'ADD review_comment VARCHAR2(1000)' },
  ],
};

async function run() {
  let conn;
  try {
    conn = await oracledb.getConnection({
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      connectString: process.env.DB_CONNECT_STRING,
    });

    for (const [table, columns] of Object.entries(tables)) {
      console.log(`\n--- Checking ${table} ---`);
      const result = await conn.execute(
        `SELECT column_name FROM user_tab_columns WHERE table_name = :t`,
        { t: table }
      );
      const existing = result.rows.map(r => r.COLUMN_NAME);

      for (const col of columns) {
        if (!existing.includes(col.name)) {
          try {
            await conn.execute(`ALTER TABLE ${table} ${col.sql}`);
            console.log(`✅ ${col.name} added`);
          } catch (err) {
            console.log(`❌ ${col.name} failed: ${err.message}`);
          }
        } else {
          console.log(`⏭️  ${col.name} exists`);
        }
      }
    }

    console.log('\n✅ Comprehensive migration complete');
  } catch (err) {
    console.error('Migration failed:', err.message);
  } finally {
    if (conn) await conn.close();
  }
}

run();
