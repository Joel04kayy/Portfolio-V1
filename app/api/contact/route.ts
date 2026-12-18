import { NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

export async function POST(request: Request) {
  try {
    const { name, email, message } = await request.json()
    const smtpUser = process.env.SMTP_USER || 'Joel04kayy@gmail.com'
    const contactEmail = process.env.CONTACT_EMAIL || smtpUser

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Please complete all fields.' }, { status: 400 })
    }

    if (!process.env.SMTP_PASSWORD) {
      return NextResponse.json({ error: 'Email delivery is not configured yet.' }, { status: 500 })
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: smtpUser,
        pass: process.env.SMTP_PASSWORD,
      },
    })

    await transporter.sendMail({
      from: contactEmail,
      to: contactEmail,
      replyTo: email,
      subject: 'Portfolio Message from Website',
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Contact email failed:', error)
    return NextResponse.json({ error: 'Unable to send your message right now.' }, { status: 500 })
  }
}
