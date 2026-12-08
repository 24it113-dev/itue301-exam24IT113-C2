const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    const startTime = new Date().toISOString();
    console.log(
      `[REMINDER] start | ${startTime} | Sending SMS reminder for ${appointmentNo} (${doctorName}, ${date}, ${timeSlot})`
    );

    // Simulate 2-second SMS gateway delay without blocking the HTTP response
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const doneTime = new Date().toISOString();
    console.log(
      `[REMINDER] done  | ${doneTime} | SMS reminder sent for ${appointmentNo}`
    );
  } catch (error) {
    console.error(`[REMINDER] error | Failed to send reminder for ${appointmentNo}:`, error.message);
  }
});
