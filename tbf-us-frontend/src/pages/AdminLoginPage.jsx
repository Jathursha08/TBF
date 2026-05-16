import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { adminLogin } from '../api/adminApi'

const AdminLoginPage = () => {
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await adminLogin({ username: form.username, password: form.password })
      localStorage.setItem('tbf_admin_token', res.data.token)
      localStorage.setItem('tbf_admin', JSON.stringify(res.data.admin))
      navigate('/admin/dashboard')
    } catch (err) {
      setError(err.response?.data || 'Login failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen canvas-gradient flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-primary font-extrabold text-2xl">
            <span className="material-symbols-outlined text-3xl">commute</span>
            TBF-US
          </Link>
          <p className="text-on-surface-variant text-sm mt-1">Admin Portal</p>
        </div>

        <div className="glass-card p-6 sm:p-8">
          <div className="flex items-center gap-2 mb-6">
            <span className="material-symbols-outlined text-primary text-2xl">admin_panel_settings</span>
            <h2 className="text-xl font-bold text-on-surface">Admin Sign In</h2>
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-4 text-sm">
              <span className="material-symbols-outlined text-base">error</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="text-sm font-semibold text-on-surface mb-1.5 block">Admin Username</label>
              <div className="flex items-center gap-2 border border-outline-variant rounded-xl px-3 py-2.5 bg-surface focus-within:border-primary transition-colors">
                <span className="material-symbols-outlined text-on-surface-variant text-xl">person</span>
                <input
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  placeholder="Admin username"
                  required
                  className="flex-1 bg-transparent outline-none text-sm text-on-surface placeholder:text-outline"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-on-surface mb-1.5 block">Password</label>
              <div className="flex items-center gap-2 border border-outline-variant rounded-xl px-3 py-2.5 bg-surface focus-within:border-primary transition-colors">
                <span className="material-symbols-outlined text-on-surface-variant text-xl">lock</span>
                <input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Admin password"
                  required
                  className="flex-1 bg-transparent outline-none text-sm text-on-surface placeholder:text-outline"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary justify-center mt-2 py-3"
            >
              {loading
                ? <><span className="material-symbols-outlined text-base animate-spin">progress_activity</span> Signing in...</>
                : <><span className="material-symbols-outlined text-base">login</span> Admin Sign In</>
              }
            </button>
          </form>

          <div className="mt-4 text-center">
            <Link to="/login" className="text-sm text-on-surface-variant hover:text-primary transition-colors">
              ← Back to Student Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminLoginPage
