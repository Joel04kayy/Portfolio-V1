import Navbar from '../components/Navbar'
import Timeline from '../components/Timeline'

export default function Experience() {
  return (
    <main className="experience-page min-h-screen text-label relative">
      <Navbar />
      
      <section className="pt-32 sm:pt-36 pb-32 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-7xl mx-auto">
          <h2 className="large-title text-center mb-4">Experience</h2>
          <Timeline />
        </div>
      </section>
    </main>
  )
} 