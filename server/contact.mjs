// Keep user input out of the envelope, sender, subject and recipient.
// Only a single validated address can become the reply target.
export const deliverContact = async (payload, { secret, mailer, from, to }) => {
  const { user_name: name, user_email: email, message, captchaToken } = payload
  if (
    ![name, email, message, captchaToken].every(value => typeof value === 'string' && value.trim()) ||
    name.length > 100 || email.length > 254 || message.length > 2000 || captchaToken.length > 4096 ||
    !/^[^\s@,;<>:"\\()[\]]+@[^\s@,;<>:"\\()[\]]+\.[^\s@,;<>:"\\()[\]]+$/.test(email) ||
    /[\u0000-\u001f\u007f]/.test(name + email)
  ) return 400

  try {
    const verification = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret, response: captchaToken }),
      signal: AbortSignal.timeout(6000),
    })
    if (!verification.ok) return 503
    const result = await verification.json()
    if (result.success !== true) return 403
  } catch {
    return 503
  }

  try {
    await mailer.sendMail({
      from,
      to,
      replyTo: { name: name.trim(), address: email },
      subject: 'New portfolio enquiry',
      text: [name.trim(), email, '', message.trim()].join('\n'),
    })
    return 204
  } catch (error) {
    console.error('[contact] SMTP delivery failed', error.code)
    return 502
  }
}
