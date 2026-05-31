const twilioService = require('./twilioService');

const send = async (to, message, channel = 'whatsapp') => {
  if (!process.env.TWILIO_ACCOUNT_SID || process.env.TWILIO_ACCOUNT_SID === 'ACxxx') {
    console.log(`[SIMULATED] Enviar ${channel} a ${to}: ${message}`);
    return { success: true, simulated: true };
  }
  try {
    if (channel === 'whatsapp') {
      await twilioService.sendWhatsApp(to, message);
    } else {
      await twilioService.sendSMS(to, message);
    }
    return { success: true };
  } catch (error) {
    console.error('Error sending notification:', error);
    return { success: false, error };
  }
};

module.exports = { send };