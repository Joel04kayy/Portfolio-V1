'use client';

import Navbar from '../components/Navbar'

export default function Resume() {
  return (
    <main className="min-h-screen text-label relative">
      <Navbar />
      
      <div className="pt-32 sm:pt-36 pb-32 px-4 sm:px-6 lg:px-8 relative z-10">
        <h2 className="large-title text-center mb-8 sm:mb-10">Resume</h2>
        
        <div className="max-w-4xl mx-auto">
          <div className="glass glass-card p-3 sm:p-6">
            <div className="w-full h-[70vh] min-h-[480px] mb-6">
              <iframe
                src="/resume.pdf"
                className="w-full h-full rounded-[18px] bg-white"
                title="Resume PDF"
              />
            </div>
            <div className="flex justify-center">
              <a href="/resume.pdf" download className="btn btn-tint lg-press">
                Download
              </a>
            </div>
          </div>
        </div>
      </div>

    </main>
  )
} 