import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'

const Navbar = () => {
  const { isAuthenticated, logout, user } = useAuth()
  const { acceptedCount, unreadMessages } = useNotifications()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => { logout(); navigate('/') }
  const isActive = (path) => location.pathname === path

  const totalBadge = acceptedCount + unreadMessages

  return (
    <nav className="glass-nav sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-primary font-extrabold text-xl tracking-tight">
          <span className="material-symbols-outlined text-2xl">commute</span>
          TBF-US
        </Link>

        <div className="hidden sm:flex items-center gap-1">
          <Link to="/trips"
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive('/trips') ? 'bg-primary/10 text-primary' : 'text-on-surface-variant hover:text-primary hover:bg-primary/5'}`}>
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-base">search</span>Find a Buddy
            </span>
          </Link>
          {isAuthenticated && (
            <>
              <Link to="/post-trip"
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive('/post-trip') ? 'bg-primary/10 text-primary' : 'text-on-surface-variant hover:text-primary hover:bg-primary/5'}`}>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-base">add_circle</span>Post a Trip
                </span>
              </Link>
              <Link to="/dashboard"
                className={`relative px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive('/dashboard') ? 'bg-primary/10 text-primary' : 'text-on-surface-variant hover:text-primary hover:bg-primary/5'}`}>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-base">dashboard</span>Dashboard
                  {totalBadge > 0 && (
                    <span className="ml-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold leading-none">
                      {totalBadge > 9 ? '9+' : totalBadge}
                    </span>
                  )}
                </span>
              </Link>
              <Link to="/profile"
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive('/profile') ? 'bg-primary/10 text-primary' : 'text-on-surface-variant hover:text-primary hover:bg-primary/5'}`}>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-base">person</span>Profile
                </span>
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-2 px-1 sm:px-2 min-w-0 max-w-[140px] sm:max-w-none">
                <img
                  src={user?.profilePicture || `https://ui-avatars.com/api/?name=User&background=E8F0FE&color=1A73E8`}
                  alt={user?.name || 'User'}
                  className="w-8 h-8 rounded-full object-cover border border-outline-variant/40 flex-shrink-0"
                />
                <span className="text-sm font-semibold text-on-surface truncate max-w-[6.5rem] sm:max-w-[12rem]">{user?.name || user?.username || 'User'}</span>
              </div>
              <button onClick={handleLogout} className="btn-secondary text-sm py-2 px-4">
                <span className="material-symbols-outlined text-base">logout</span>Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary text-sm py-2 px-4">Sign In</Link>
              <Link to="/register" className="btn-primary text-sm py-2 px-4">Register</Link>
            </>
          )}
        </div>
      </div>

      {isAuthenticated && (
        <div className="sm:hidden flex border-t border-outline-variant/30 bg-white/60">
          <Link to="/trips" className={`flex-1 py-2 flex flex-col items-center gap-0.5 text-xs font-medium ${isActive('/trips') ? 'text-primary' : 'text-on-surface-variant'}`}>
            <span className="material-symbols-outlined text-xl">search</span>Find
          </Link>
          <Link to="/post-trip" className={`flex-1 py-2 flex flex-col items-center gap-0.5 text-xs font-medium ${isActive('/post-trip') ? 'text-primary' : 'text-on-surface-variant'}`}>
            <span className="material-symbols-outlined text-xl">add_circle</span>Post
          </Link>
          <Link to="/dashboard" className={`relative flex-1 py-2 flex flex-col items-center gap-0.5 text-xs font-medium ${isActive('/dashboard') ? 'text-primary' : 'text-on-surface-variant'}`}>
            <span className="relative inline-flex">
              <span className="material-symbols-outlined text-xl">dashboard</span>
              {totalBadge > 0 && (
                <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold">{totalBadge > 9 ? '9+' : totalBadge}</span>
              )}
            </span>
            Dashboard
          </Link>
          <Link to="/profile" className={`flex-1 py-2 flex flex-col items-center gap-0.5 text-xs font-medium ${isActive('/profile') ? 'text-primary' : 'text-on-surface-variant'}`}>
            <span className="material-symbols-outlined text-xl">person</span>Profile
          </Link>
        </div>
      )}
    </nav>
  )
}

export default Navbar
