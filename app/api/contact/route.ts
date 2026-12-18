import { NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_NAME = 100
const MAX_MESSAGE = 5000

export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 400 })
  }

  const name = String(body.name ?? '').trim()
  const email = String(body.email ?? '').trim()
  const message = String(body.message ?? '').trim()

  // Hidden "website" field: people never see it, spam bots fill it in.
  // Pretend it worked so the bot moves on.
  if (String(body.website ?? '').trim()) {
    return NextResponse.json({ success: true })
  }

  if (!name || !email || !message) {
    return NextResponse.json({ error: 'Please fill in your name, email and message.' }, { status: 400 })
  }
  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: 'That email address doesn\'t look right.' }, { status: 400 })
  }
  if (name.length > MAX_NAME || message.length > MAX_MESSAGE) {
    return NextResponse.json({ error: 'Your message is too long. Please shorten it a bit.' }, { status: 400 })
  }

  const smtpUser = process.env.SMTP_USER || 'Joel04kayy@gmail.com'
  // Gmail shows app passwords with spaces ("abcd efgh ijkl mnop"); they work either way
  const smtpPassword = (process.env.SMTP_PASSWORD || '').replace(/\s+/g, '')
  const contactEmail = process.env.CONTACT_EMAIL || smtpUser

  if (!smtpPassword) {
    console.error('Contact form: SMTP_PASSWORD is not set')
    return NextResponse.json({ error: 'Messages can\'t be sent right now. Please email me directly instead.' }, { status: 500 })
  }

  const port = Number(process.env.SMTP_PORT || 587)
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465,
    auth: { user: smtpUser, pass: smtpPassword },
  })

  try {
    await transporter.sendMail({
      // Gmail only sends as the signed-in account, so the visitor goes in Reply-To
      from: { name: 'Portfolio Contact Form', address: smtpUser },
      to: contactEmail,
      replyTo: { name, address: email },
      subject: `Portfolio message from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    const code = (error as { code?: string }).code
    if (code === 'EAUTH') {
      console.error('Contact form: Gmail rejected the login. SMTP_PASSWORD must be a 16-letter Google app password, not your regular password.')
    } else {
      console.error('Contact form: sending failed', error)
    }
    return NextResponse.json({ error: 'Messages can\'t be sent right now. Please email me directly instead.' }, { status: 500 })
  }
}
