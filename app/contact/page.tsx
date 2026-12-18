'use client';

import { FormEvent, useState } from 'react';
import Navbar from '../components/Navbar'
import Image from 'next/image';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    website: '' // hidden spam trap, see the API route
  });
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    setStatus(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to send your message.');

      setStatus({ ok: true, text: 'Thanks! Your message was sent, and I\'ll get back to you soon.' });
      setFormData({ name: '', email: '', message: '', website: '' });
    } catch (error) {
      setStatus({ ok: false, text: error instanceof Error ? error.message : 'Unable to send your message.' });
    } finally {
      setIsSending(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [id]: value
    }));
  };

  return (
    <main className="min-h-screen text-label relative flex flex-col">
      <Navbar />
      
      <section className="flex-1 flex flex-col items-center px-4 pt-32 pb-32 sm:px-6 sm:pt-36 lg:px-8 relative z-10">
        <h2 className="large-title text-center mb-8 sm:mb-10">Contact Me</h2>
        <div className="max-w-2xl w-full">
          <div className="glass glass-card reveal p-5 sm:p-8">
            {/* Same frosted buttons as the dock */}
            <div className="contact-socials mb-6">
              <a href="https://github.com/Joel04kayy" target="_blank" rel="noopener noreferrer" className="social-button lg-press github" aria-label="GitHub">
                <svg className="cf-icon-svg" xmlns="http://www.w3.org/2000/svg" viewBox="-2.5 0 19 19"><path d="M9.464 17.178a4.506 4.506 0 0 1-2.013.317 4.29 4.29 0 0 1-2.007-.317.746.746 0 0 1-.277-.587c0-.22-.008-.798-.012-1.567-2.564.557-3.105-1.236-3.105-1.236a2.44 2.44 0 0 0-1.024-1.348c-.836-.572.063-.56.063-.56a1.937 1.937 0 0 1 1.412.95 1.962 1.962 0 0 0 2.682.765 1.971 1.971 0 0 1 .586-1.233c-2.046-.232-4.198-1.023-4.198-4.554a3.566 3.566 0 0 1 .948-2.474 3.313 3.313 0 0 1 .091-2.438s.773-.248 2.534.945a8.727 8.727 0 0 1 4.615 0c1.76-1.193 2.532-.945 2.532-.945a3.31 3.31 0 0 1 .092 2.438 3.562 3.562 0 0 1 .947 2.474c0 3.54-2.155 4.32-4.208 4.548a2.195 2.195 0 0 1 .625 1.706c0 1.232-.011 2.227-.011 2.529a.694.694 0 0 1-.272.587z"></path></svg>
              </a>
              <a href="https://linkedin.com/in/joel-kayyalakam" target="_blank" rel="noopener noreferrer" className="social-button lg-press linkedin" aria-label="LinkedIn">
                <svg viewBox="0 -2 44 44" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink">
                  <g id="Icons" stroke="none" strokeWidth="1">
                    <g transform="translate(-702.000000, -265.000000)">
                      <path d="M746,305 L736.2754,305 L736.2754,290.9384 C736.2754,287.257796 734.754233,284.74515 731.409219,284.74515 C728.850659,284.74515 727.427799,286.440738 726.765522,288.074854 C726.517168,288.661395 726.555974,289.478453 726.555974,290.295511 L726.555974,305 L716.921919,305 C716.921919,305 717.046096,280.091247 716.921919,277.827047 L726.555974,277.827047 L726.555974,282.091631 C727.125118,280.226996 730.203669,277.565794 735.116416,277.565794 C741.21143,277.565794 746,281.474355 746,289.890824 L746,305 L746,305 Z M707.17921,274.428187 L707.117121,274.428187 C704.0127,274.428187 702,272.350964 702,269.717936 C702,267.033681 704.072201,265 707.238711,265 C710.402634,265 712.348071,267.028559 712.41016,269.710252 C712.41016,272.34328 710.402634,274.428187 707.17921,274.428187 L707.17921,274.428187 L707.17921,274.428187 Z M703.109831,277.827047 L711.685795,277.827047 L711.685795,305 L703.109831,305 L703.109831,277.827047 L703.109831,277.827047 Z" id="LinkedIn"></path>
                    </g>
                  </g>
                </svg>
              </a>
              <a href="mailto:Joel04kayy@gmail.com" className="social-button lg-press email" aria-label="Email">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
                  <path d="M22 8.62V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.62l9.55 4.77a1 1 0 0 0 .9 0L22 8.62zM12 11.38l-10-5V6c0-1.1.9-2 2-2h16a2 2 0 0 1 2 2v.38l-10 5z"/>
                </svg>
              </a>
              <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="social-button lg-press resume" aria-label="Resume">
                <Image
                  src="/resumeIcon.png"
                  alt=""
                  width={24}
                  height={24}
                  className="h-6 w-6"
                />
              </a>
            </div>

            <p className="text-center text-label-2 mb-6 sm:mb-8">Feel free to reach out through any of these platforms or use the form below to send me a message directly :)</p>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="contact-trap" aria-hidden="true">
                <label htmlFor="website">Leave this empty</label>
                <input type="text" id="website" tabIndex={-1} autoComplete="off" value={formData.website} onChange={handleChange} />
              </div>
              <div>
                <label htmlFor="name" className="field-label">
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="field"
                  required
                />
              </div>
              <div>
                <label htmlFor="email" className="field-label">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="field"
                  required
                />
              </div>
              <div>
                <label htmlFor="message" className="field-label">
                  Message
                </label>
                <textarea
                  id="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows={4}
                  className="field"
                  required
                />
              </div>
              <div className="flex justify-center">
                <button type="submit" className="btn btn-glass btn-send glass glass-pill lg-press w-full sm:w-auto sm:min-w-[12rem]" disabled={isSending}>
                  {isSending ? 'Sending...' : 'Send Message'}
                </button>
              </div>
              {status && (
                <p className={`contact-status ${status.ok ? 'contact-status-ok' : 'contact-status-error'}`} role="status">{status.text}</p>
              )}
            </form>
          </div>
        </div>
      </section>

    </main>
  )
} 