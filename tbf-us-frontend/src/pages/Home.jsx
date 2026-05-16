import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import MainLayout from '../layouts/MainLayout'

const Home = () => {
  const { isAuthenticated } = useAuth()

  return (
    <MainLayout>
      {/* Hero */}
      <section className="text-center py-12 sm:py-20 fade-in">
        <div className="inline-flex items-center gap-2 bg-primary-fixed text-primary text-xs font-semibold px-4 py-1.5 rounded-full mb-6">
          <span className="material-symbols-outlined text-sm">school</span>
          For University Students in Sri Lanka
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-on-surface leading-tight mb-4">
          Travel Together,
          <span className="block text-primary">Save More</span>
        </h1>
        <p className="text-on-surface-variant text-base sm:text-lg max-w-xl mx-auto mb-8 leading-relaxed">
          Find travel buddies going your way. Share costs, split fares, and make
          university commutes affordable with TBF-US.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
          <Link to="/trips" className="btn-primary text-base px-8 py-3">
            <span className="material-symbols-outlined">search</span>
            Find a Buddy
          </Link>
          {!isAuthenticated ? (
            <Link to="/register" className="btn-secondary text-base px-8 py-3">
              <span className="material-symbols-outlined">person_add</span>
              Create Account
            </Link>
          ) : (
            <Link to="/post-trip" className="btn-secondary text-base px-8 py-3">
              <span className="material-symbols-outlined">add_circle</span>
              Post a Trip
            </Link>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 sm:mt-8">
        {[
          {
            icon: 'savings',
            title: 'Split Fares',
            desc: 'Share travel costs with fellow students. Save thousands of rupees every month.',
          },
          {
            icon: 'group',
            title: 'Safe Buddies',
            desc: 'Connect only with verified university students from your campus.',
          },
          {
            icon: 'schedule',
            title: 'Plan Ahead',
            desc: 'Browse upcoming trips and request to join before travel day.',
          },
        ].map((f) => (
          <div key={f.title} className="glass-card p-6 text-center fade-in">
            <div className="w-12 h-12 rounded-xl bg-primary-fixed flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-primary text-2xl">{f.icon}</span>
            </div>
            <h3 className="font-bold text-on-surface mb-2">{f.title}</h3>
            <p className="text-sm text-on-surface-variant leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* CTA Banner */}
      {!isAuthenticated && (
        <section className="mt-8 glass-card p-6 sm:p-10 text-center fade-in bg-gradient-to-r from-primary/5 to-primary-fixed/40">
          <h2 className="text-2xl font-bold text-on-surface mb-2">Ready to start saving?</h2>
          <p className="text-on-surface-variant mb-6 text-sm">
            Join thousands of students already travelling smarter.
          </p>
          <Link to="/register" className="btn-primary px-8 py-3 text-base">
            <span className="material-symbols-outlined">rocket_launch</span>
            Get Started — Free
          </Link>
        </section>
      )}
    </MainLayout>
  )
}

export default Home
