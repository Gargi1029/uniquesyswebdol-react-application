/**
 * RECAPTCHA VERIFICATION UTILITY
 * ===============================
 * Server-side verification for Google reCAPTCHA v3
 */

interface RecaptchaResponse {
  success: boolean;
  challenge_ts?: string;
  hostname?: string;
  score?: number;
  action?: string;
  'error-codes'?: string[];
}

/**
 * Verify reCAPTCHA token with Google's API
 * @param token - reCAPTCHA token from client
 * @param expectedAction - Expected action name (e.g., 'contact_form')
 * @returns Verification result with score
 */
export async function verifyRecaptcha(
  token: string,
  expectedAction: string = 'submit'
): Promise<{ success: boolean; score?: number; error?: string }> {
  const secretKey = process.env.RECAPTCHA_SECRET_KEY;

  if (!secretKey) {
    console.warn('RECAPTCHA_SECRET_KEY not configured. Skipping verification.');
    return { success: true }; // Allow in dev without config
  }

  try {
    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `secret=${secretKey}&response=${token}`,
    });

    const data: RecaptchaResponse = await response.json();

    if (!data.success) {
      console.error('reCAPTCHA verification failed:', data['error-codes']);
      return {
        success: false,
        error: 'reCAPTCHA verification failed',
      };
    }

    // Check if action matches
    if (data.action !== expectedAction) {
      console.error(`reCAPTCHA action mismatch: expected ${expectedAction}, got ${data.action}`);
      return {
        success: false,
        error: 'Invalid action',
      };
    }

    // Check score (0.0 - 1.0, higher is more likely human)
    const score = data.score || 0;
    const threshold = 0.5; // Adjust based on your needs

    if (score < threshold) {
      console.warn(`Low reCAPTCHA score: ${score}. Possible bot.`);
      return {
        success: false,
        score,
        error: 'Suspicious activity detected',
      };
    }

    return {
      success: true,
      score,
    };
  } catch (error) {
    console.error('reCAPTCHA verification error:', error);
    return {
      success: false,
      error: 'Verification failed',
    };
  }
}
