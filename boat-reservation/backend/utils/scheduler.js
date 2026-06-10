const { execute } = require('../config/db');

const CHECK_INTERVAL = 5 * 60 * 1000;

async function autoCompleteReservations() {
  try {
    const result = await execute(
      `UPDATE RESERVATIONS SET status = 'completed', updated_at = SYSDATE
       WHERE status = 'confirmed' AND end_datetime < SYSDATE`
    );
    if (result.rowsAffected > 0) {
      console.log(`[Scheduler] Auto-completed ${result.rowsAffected} reservation(s)`);
    }
  } catch (err) {
    console.error('[Scheduler] Error auto-completing reservations:', err.message);
  }
}

function startScheduler() {
  autoCompleteReservations();
  setInterval(autoCompleteReservations, CHECK_INTERVAL);
  console.log(`[Scheduler] Started (runs every ${CHECK_INTERVAL / 60000} minutes)`);
}

module.exports = { startScheduler };
