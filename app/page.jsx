'use client';

import Navbar from './components/Navbar'
import { useTypewriter, Cursor } from 'react-simple-typewriter'

export default function Home() {
  const [text] = useTypewriter({
    words: ['Computer Science Student', 'Software Developer', 'Full Stack Developer', 'Tech Enthusiast', 'Basketball Player', 'Badminton Player'],
    loop: true,
    typeSpeed: 100,
    deleteSpeed: 75
  });

  return (
    <main className="relative min-h-screen overflow-hidden text-label">
      <Navbar />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 pb-28 pt-28 sm:px-6 lg:px-8">
        <section className="w-full max-w-6xl">
          <div className="text-center">
            <h1 className="hero-title text-[2.6rem] font-bold leading-[1.05] tracking-[-0.04em] sm:text-6xl md:text-[5.4rem]">
              Hey, I&apos;m <span className="hero-name mt-1 block sm:mt-0 sm:inline">Joel Kayyalakam</span>
            </h1>
            <div className="hero-subtitle mt-5 text-lg font-medium tracking-[-0.02em] text-label-2 sm:mt-7 sm:text-2xl md:text-[2.1rem]">
              I&apos;m a <span className="hero-name font-semibold">{text}</span>
              <Cursor cursorColor="var(--label)" />
            </div>
          </div>
        </section>
      </div>

    </main>
  )
} 