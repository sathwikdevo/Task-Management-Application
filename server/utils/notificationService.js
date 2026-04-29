import axios from 'axios';

/**
 * Sends a notification to an external API.
 * Falls back gracefully if the API is not configured.
 *
 * @param {string} userEmail
 * @param {string} message
 */
export const sendExternalNotification = async (userEmail, message) => {
  const apiUrl = process.env.NOTIFICATION_API_URL;
  const apiKey = process.env.NOTIFICATION_API_KEY;

  // Skip if not configured (placeholder values)
  if (!apiUrl || apiUrl.includes('notificationservice.com') || !apiKey || apiKey === 'your_api_key') {
    console.log(`📧 [Notification skipped - no API configured] To: ${userEmail} | ${message}`);
    return;
  }

  try {
    await axios.post(apiUrl, {
      apiKey,
      userEmail,
      message,
    });
    console.log(`✅ Notification sent to ${userEmail}`);
  } catch (error) {
    // Log but don't crash — notifications are non-critical
    console.error(`❌ Failed to send notification to ${userEmail}: ${error.message}`);
  }
};
