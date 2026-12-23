import sendEmail from '../utils/email.js'
import { SubscribeToQueue } from './rabbitmq.js'

const emailLayout = (content) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="x-apple-disable-message-reformatting">
    <title>ReserveX</title>
  </head>
  <body style="margin:0;padding:0;background-color:#edf4f2;font-family:Arial,Helvetica,sans-serif;color:#16312b">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#edf4f2" style="width:100%;background-color:#edf4f2">
      <tr>
        <td align="center" style="padding:32px 16px">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;border-collapse:separate;border-spacing:0">
            <tr>
              <td bgcolor="#16312b" style="padding:26px 32px;border-radius:16px 16px 0 0">
                <div style="color:#fff;font-size:24px;font-weight:700;letter-spacing:-.4px">ReserveX</div>
                <div style="margin-top:5px;color:#bde0d6;font-size:11px;font-weight:700;letter-spacing:1.6px">SMART RESERVATIONS</div>
              </td>
            </tr>
            <tr>
              <td bgcolor="#ffffff" style="padding:36px 32px;background-color:#ffffff">
                ${content}
              </td>
            </tr>
            <tr>
              <td bgcolor="#ffffff" style="padding:0 32px">
                <div style="height:1px;background-color:#ece9f4;font-size:1px;line-height:1px">&nbsp;</div>
              </td>
            </tr>
            <tr>
              <td bgcolor="#ffffff" style="padding:20px 32px 26px;border-radius:0 0 16px 16px;color:#697b76;font-size:12px;line-height:1.6">
                ReserveX helps you discover availability, reserve with confidence, and manage bookings easily.<br>
                © ReserveX · Reservation management made simple
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
})[character])

const getUserName = (fullName, legacyFullname) => {
  const firstName = fullName?.firstName ?? legacyFullname?.firstname ?? ''
  const lastName = fullName?.lastName ?? legacyFullname?.lastname ?? ''
  return [firstName, lastName].filter(Boolean).join(' ').trim()
}

async function StartListener() {
  await SubscribeToQueue('user_registered', async ({ email, fullName, Fullname }) => {
    const name = getUserName(fullName, Fullname) || 'there'
    const safeName = escapeHtml(name)
    const template = emailLayout(`
      <div style="display:inline-block;padding:7px 11px;border-radius:20px;background-color:#e7f3ef;color:#176b58;font-size:11px;font-weight:700;letter-spacing:1px">ACCOUNT READY</div>
      <h1 style="margin:20px 0 12px;color:#16312b;font-size:30px;line-height:1.2;letter-spacing:-.6px">Welcome to ReserveX,<br>${safeName}!</h1>
      <p style="margin:0 0 28px;color:#526863;font-size:16px;line-height:1.7">Your reservation account is ready. Discover available services, book quickly, and keep every reservation in one place.</p>
      <h2 style="margin:0 0 16px;color:#16312b;font-size:18px;line-height:1.4">Make the most of your account</h2>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse">
        <tr>
          <td width="42" valign="top" style="width:42px;padding:12px 0;border-bottom:1px solid #e4ece9;color:#1c8068;font-size:13px;font-weight:700">01</td>
          <td valign="top" style="padding:12px 0;border-bottom:1px solid #e4ece9">
            <strong style="color:#16312b;font-size:14px">Browse available options</strong><br>
            <span style="color:#61756f;font-size:13px;line-height:1.6">Find the date, time, and service that works for you.</span>
          </td>
        </tr>
        <tr>
          <td width="42" valign="top" style="width:42px;padding:12px 0;border-bottom:1px solid #e4ece9;color:#1c8068;font-size:13px;font-weight:700">02</td>
          <td valign="top" style="padding:12px 0;border-bottom:1px solid #e4ece9">
            <strong style="color:#16312b;font-size:14px">Create a reservation</strong><br>
            <span style="color:#61756f;font-size:13px;line-height:1.6">Choose your preferred details and confirm in a few simple steps.</span>
          </td>
        </tr>
        <tr>
          <td width="42" valign="top" style="width:42px;padding:12px 0;border-bottom:1px solid #e4ece9;color:#1c8068;font-size:13px;font-weight:700">03</td>
          <td valign="top" style="padding:12px 0;border-bottom:1px solid #e4ece9">
            <strong style="color:#16312b;font-size:14px">Track your bookings</strong><br>
            <span style="color:#61756f;font-size:13px;line-height:1.6">Review status and details whenever you need them.</span>
          </td>
        </tr>
        <tr>
          <td width="42" valign="top" style="width:42px;padding:12px 0;color:#1c8068;font-size:13px;font-weight:700">04</td>
          <td valign="top" style="padding:12px 0">
            <strong style="color:#16312b;font-size:14px">Stay updated</strong><br>
            <span style="color:#61756f;font-size:13px;line-height:1.6">Receive email notifications for confirmations and reservation changes.</span>
          </td>
        </tr>
      </table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;margin-top:26px">
        <tr>
          <td bgcolor="#edf7f4" style="padding:18px 20px;border-radius:12px;background-color:#edf7f4">
            <strong style="color:#176b58;font-size:14px">Your first step</strong>
            <p style="margin:6px 0 0;color:#526863;font-size:13px;line-height:1.6">Sign in and create your first reservation. You can review and manage it from your account dashboard.</p>
          </td>
        </tr>
      </table>
      <p style="margin:28px 0 0;color:#526863;font-size:14px;line-height:1.6">We’re glad you’re here.<br><strong style="color:#16312b">The ReserveX Team</strong></p>
    `)

    await sendEmail(
      email,
      'Welcome to ReserveX',
      `Welcome to ReserveX, ${name}!\n\nDiscover available options, create reservations, track bookings, and receive updates from one convenient account.\n\nThe ReserveX Team`,
      template,
    )
  })

  await SubscribeToQueue('user_logged_in', async ({ email, fullName, Fullname }) => {
    const firstName = getUserName(fullName, Fullname).split(' ')[0] || 'there'
    const safeName = escapeHtml(firstName)
    const safeEmail = escapeHtml(email)
    const template = emailLayout(`
      <h1 style="margin:0 0 16px;color:#16312b;font-size:24px">New sign-in to your account</h1>
      <p style="line-height:1.6;color:#526863">Hi ${safeName}, your ReserveX account was just accessed.</p>
      <p style="padding:16px;background:#edf7f4;border-radius:10px;line-height:1.6;color:#526863">
        <strong>Account:</strong> ${safeEmail}<br>
        <strong>Service:</strong> ReserveX
      </p>
      <p style="line-height:1.6;color:#526863">If this was you, no action is needed. If you don't recognize this sign-in, reset your password and secure your account.</p>
      <p style="margin-top:28px;color:#526863">Stay safe,<br><strong style="color:#16312b">The ReserveX Team</strong></p>
    `)

    await sendEmail(
      email,
      'New sign-in to your ReserveX account',
      `Hi ${firstName}, your ReserveX account (${email}) was just accessed. If this was you, no action is needed. If you don't recognize this sign-in, reset your password and secure your account.`,
      template,
    )
  })
await SubscribeToQueue('user_forget_password', async ({ email, fullName, Fullname, otp }) => {
    const name = getUserName(fullName, Fullname) || 'there'
    const safeName = escapeHtml(name)
    const safeEmail = escapeHtml(email)
    const safeOtp = escapeHtml(otp)

    const template = emailLayout(`
      <h1 style="margin:0 0 16px;color:#16312b;font-size:24px">
        Password Reset Request
      </h1>

      <p style="line-height:1.6;color:#526863">
        Hi ${safeName}, we received a request to reset your ReserveX account password.
      </p>

      <p style="line-height:1.6;color:#526863">
        Use the verification code below to reset your password:
      </p>

      <div style="margin:24px 0;padding:20px;background:#edf7f4;border-radius:10px;text-align:center">
        <p style="margin:0 0 8px;color:#526863;font-size:14px">
          Your verification code
        </p>
        <h1 style="margin:0;color:#16312b;font-size:32px;letter-spacing:8px">
          ${safeOtp}
        </h1>
      </div>

      <p style="line-height:1.6;color:#526863">
        <strong>Account:</strong> ${safeEmail}
      </p>

      <p style="line-height:1.6;color:#526863">
        This OTP is valid for 5 minutes. Please do not share this code with anyone.
      </p>

      <p style="line-height:1.6;color:#526863">
        If you didn't request a password reset, you can safely ignore this email.
        Your account will remain secure.
      </p>

      <p style="margin-top:28px;color:#526863">
        Stay safe,<br>
        <strong style="color:#16312b">The ReserveX Team</strong>
      </p>
    `)

    await sendEmail(
      email,
      'Reset Your ReserveX Password',
      `Hi ${name}, your password reset OTP is ${otp}. It is valid for 5 minutes. Do not share this code with anyone.`,
      template,
    )
})
}

export default StartListener