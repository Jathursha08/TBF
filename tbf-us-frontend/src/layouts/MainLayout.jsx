import Navbar from '../components/Navbar'

const MainLayout = ({ children }) => {
  return (
    <div className="min-h-screen canvas-gradient">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>
    </div>
  )
}

export default MainLayout
