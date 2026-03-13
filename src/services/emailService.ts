import emailjs from '@emailjs/browser'

const SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
const PUBLIC_KEY  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY

export async function sendOtpEmail(toEmail: string, otpCode: string, amount: string, network: string): Promise<void> {
  console.log('[EmailJS] Sending to:', toEmail, '| Code:', otpCode)
  console.log('[EmailJS] SERVICE_ID:', SERVICE_ID)
  console.log('[EmailJS] TEMPLATE_ID:', TEMPLATE_ID)
  console.log('[EmailJS] PUBLIC_KEY:', PUBLIC_KEY ? PUBLIC_KEY.slice(0, 5) + '...' : 'MISSING')

  const result = await emailjs.send(
    SERVICE_ID,
    TEMPLATE_ID,
    {
      to_email: toEmail,
      passcode: otpCode,
      time:     new Date(Date.now() + 15 * 60 * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      amount,
      network,
    },
    PUBLIC_KEY
  )
  console.log('[EmailJS] Result:', result.status, result.text)
}
