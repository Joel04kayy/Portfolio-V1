import Navbar from '../components/Navbar'

export default function Skills() {
  return (
    <main className="min-h-screen text-label relative">
      <Navbar />
      
      <section className="pt-36 pb-16 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-7xl mx-auto">
          <h2 className="large-title text-center mb-10">Skills</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass glass-card lift p-4 text-center">
              <p className="text-label-2">JavaScript</p>
            </div>
            <div className="glass glass-card lift p-4 text-center">
              <p className="text-label-2">TypeScript</p>
            </div>
            <div className="glass glass-card lift p-4 text-center">
              <p className="text-label-2">React</p>
            </div>
            <div className="glass glass-card lift p-4 text-center">
              <p className="text-label-2">Next.js</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
} 