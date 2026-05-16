import { Link } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'

const NotFound = () => (
  <MainLayout>
    <div className="flex flex-col items-center justify-center py-20 text-center fade-in">
      <span className="material-symbols-outlined text-6xl text-outline-variant mb-4">error</span>
      <h1 className="text-3xl font-extrabold text-on-surface mb-2">404 — Page Not Found</h1>
      <p className="text-on-surface-variant mb-6">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-primary">
        <span className="material-symbols-outlined text-base">home</span>
        Back to Home
      </Link>
    </div>
  </MainLayout>
)

export default NotFound
