import { useState } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { loginUser, registerUser } from '../api/authApi'
import { useAuth } from '../context/AuthContext'
import FormInput from '../components/FormInput'
import Alert from '../components/Alert'
import { isValidSLPhone } from '../utils/localization'

const AuthPage = ({ mode = 'login' }) => {
  const [tab, setTab] = useState(mode) // 'login' | 'register'
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/dashboard'

  // --- Login state ---
  const [loginForm, setLoginForm] = useState({ identity: '', password: '' })
  const [loginError, setLoginError] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)

  // --- Register state ---
  const [regForm, setRegForm] = useState({
    username: '',
    name: '',
    studentId: '',
    email: '',
    phone: '',
    university: '',
    faculty: '',
    department: '',
    profilePicture: '',
    password: '',
    confirmPassword: '',
  })
  const [regPreviewUrl, setRegPreviewUrl] = useState('')
  const [regError, setRegError] = useState('')
  const [regSuccess, setRegSuccess] = useState('')
  const [regLoading, setRegLoading] = useState(false)

  const handleLoginChange = (e) => setLoginForm({ ...loginForm, [e.target.name]: e.target.value })
  const handleRegChange   = (e) => setRegForm({ ...regForm, [e.target.name]: e.target.value })

  const handleRegPhoto = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      return setRegError('Please choose an image file for your profile picture.')
    }
    if (file.size > 2 * 1024 * 1024) {
      return setRegError('Profile picture must be 2MB or smaller.')
    }
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result
      setRegForm((f) => ({ ...f, profilePicture: dataUrl }))
      setRegPreviewUrl(dataUrl)
      setRegError('')
    }
    reader.readAsDataURL(file)
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoginError('')
    setLoginLoading(true)
    try {
      const res = await loginUser({ identity: loginForm.identity, password: loginForm.password })
      const { token, user } = res.data
      login(token, user || null)
      navigate(from, { replace: true })
    } catch (err) {
      const msg = err.response?.data || 'Login failed. Please try again.'
      setLoginError(typeof msg === 'string' ? msg : 'Login failed.')
    } finally {
      setLoginLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setRegError('')
    setRegSuccess('')

    if (regForm.password !== regForm.confirmPassword) {
      return setRegError('Passwords do not match.')
    }
    if (!isValidSLPhone(regForm.phone)) {
      return setRegError('Enter a valid Sri Lankan phone number (e.g. 0771234567).')
    }
    if (regForm.password.length < 6) {
      return setRegError('Password must be at least 6 characters.')
    }
    if (!regForm.profilePicture?.trim()) {
      return setRegError('Please upload a profile picture.')
    }
    if (!regForm.faculty?.trim()) {
      return setRegError('Faculty is required.')
    }
    if (!regForm.department?.trim()) {
      return setRegError('Department is required.')
    }

    setRegLoading(true)
    try {
      await registerUser({
        username: regForm.username,
        name: regForm.name,
        studentId: regForm.studentId,
        email: regForm.email,
        phone: regForm.phone,
        university: regForm.university,
        faculty: regForm.faculty,
        department: regForm.department,
        profilePicture: regForm.profilePicture,
        password: regForm.password,
      })
      setRegSuccess('Registration submitted! Your account is pending admin approval. You will be able to sign in once verified.')
      setRegPreviewUrl('')
      setRegForm({
        username: '',
        name: '',
        studentId: '',
        email: '',
        phone: '',
        university: '',
        faculty: '',
        department: '',
        profilePicture: '',
        password: '',
        confirmPassword: '',
      })
      // Don't redirect — user must wait for admin approval before logging in
    } catch (err) {
      const msg = err.response?.data || 'Registration failed.'
      setRegError(typeof msg === 'string' ? msg : 'Registration failed.')
    } finally {
      setRegLoading(false)
    }
  }

  return (
    <div className="min-h-screen canvas-gradient flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">

        {/* Brand */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-primary font-extrabold text-2xl">
            <span className="material-symbols-outlined text-3xl">commute</span>
            TBF-US
          </Link>
          <p className="text-on-surface-variant text-sm mt-1">Travel Buddy Finder for University Students</p>
        </div>

        <div className="glass-card p-6 sm:p-8">
          {/* Tab switcher */}
          <div className="flex bg-surface-container rounded-xl p-1 mb-6">
            <button
              onClick={() => setTab('login')}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all
                ${tab === 'login' ? 'bg-white shadow-sm text-primary' : 'text-on-surface-variant'}`}
            >
              Sign In
            </button>
            <button
              onClick={() => setTab('register')}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all
                ${tab === 'register' ? 'bg-white shadow-sm text-primary' : 'text-on-surface-variant'}`}
            >
              Register
            </button>
          </div>

          {/* LOGIN FORM */}
          {tab === 'login' && (
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <h2 className="text-xl font-bold text-on-surface mb-1">Welcome back</h2>

              {loginError && <Alert type="error" message={loginError} onClose={() => setLoginError('')} />}

              <FormInput
                label="Username or Email"
                name="identity"
                value={loginForm.identity}
                onChange={handleLoginChange}
                placeholder="username or student@university.ac.lk"
                icon="person"
                required
              />
              <FormInput
                label="Password"
                type="password"
                name="password"
                value={loginForm.password}
                onChange={handleLoginChange}
                placeholder="Enter your password"
                icon="lock"
                required
              />

              <button type="submit" disabled={loginLoading} className="btn-primary justify-center mt-2 py-3">
                {loginLoading
                  ? <><span className="material-symbols-outlined text-base animate-spin">progress_activity</span> Signing in...</>
                  : <><span className="material-symbols-outlined text-base">login</span> Sign In</>
                }
              </button>

              <p className="text-center text-sm text-on-surface-variant mt-1">
                Don't have an account?{' '}
                <button type="button" onClick={() => setTab('register')} className="text-primary font-semibold hover:underline">
                  Register here
                </button>
              </p>
              <p className="text-center text-xs text-outline mt-2">
                <Link to="/admin/login" className="hover:text-primary transition-colors">Admin login →</Link>
              </p>
            </form>
          )}

          {/* REGISTER FORM */}
          {tab === 'register' && (
            <form onSubmit={handleRegister} className="flex flex-col gap-4">
              <h2 className="text-xl font-bold text-on-surface mb-1">Create account</h2>

              {regError   && <Alert type="error"   message={regError}   onClose={() => setRegError('')}   />}
              {regSuccess && <Alert type="success" message={regSuccess}                                    />}

              <FormInput
                label="Username"
                name="username"
                value={regForm.username}
                onChange={handleRegChange}
                placeholder="e.g. kasun_p"
                icon="alternate_email"
                required
              />
              <FormInput
                label="Full Name"
                name="name"
                value={regForm.name}
                onChange={handleRegChange}
                placeholder="Kasun Perera"
                icon="person"
                required
              />
              <FormInput
                label="Student ID"
                name="studentId"
                value={regForm.studentId}
                onChange={handleRegChange}
                placeholder="e.g. IT21234567"
                icon="badge"
                required
                hint="Your university student registration number"
              />
              <FormInput
                label="University"
                name="university"
                value={regForm.university}
                onChange={handleRegChange}
                placeholder="e.g. University of Moratuwa"
                icon="school"
                required
              />
              <FormInput
                label="Faculty"
                name="faculty"
                value={regForm.faculty}
                onChange={handleRegChange}
                placeholder="e.g. Faculty of Engineering"
                icon="account_balance"
                required
              />
              <FormInput
                label="Department"
                name="department"
                value={regForm.department}
                onChange={handleRegChange}
                placeholder="e.g. Computer Science & Engineering"
                icon="menu_book"
                required
              />
              <FormInput
                label="Email Address"
                type="email"
                name="email"
                value={regForm.email}
                onChange={handleRegChange}
                placeholder="student@university.ac.lk"
                icon="email"
                required
              />
              <div>
                <label className="text-sm font-semibold text-on-surface mb-1.5 block">
                  Profile picture <span className="text-error">*</span>
                </label>
                <div className="flex flex-col sm:flex-row gap-3 items-start">
                  <img
                    src={regPreviewUrl || 'https://ui-avatars.com/api/?name=Photo&background=E8F0FE&color=1A73E8'}
                    alt="Preview"
                    className="w-16 h-16 rounded-full object-cover border border-outline-variant/40"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleRegPhoto}
                    className="text-sm text-on-surface-variant file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-primary-fixed file:text-primary file:font-semibold"
                  />
                </div>
                <p className="text-xs text-outline mt-1">Upload from your device (JPG/PNG, max 2MB)</p>
              </div>
              <FormInput
                label="Phone Number"
                type="tel"
                name="phone"
                value={regForm.phone}
                onChange={handleRegChange}
                placeholder="0771234567"
                icon="phone"
                required
                hint="Sri Lankan mobile number (07X XXXXXXX)"
              />
              <FormInput
                label="Password"
                type="password"
                name="password"
                value={regForm.password}
                onChange={handleRegChange}
                placeholder="Minimum 6 characters"
                icon="lock"
                required
              />
              <FormInput
                label="Confirm Password"
                type="password"
                name="confirmPassword"
                value={regForm.confirmPassword}
                onChange={handleRegChange}
                placeholder="Repeat your password"
                icon="lock_reset"
                required
              />

              <button type="submit" disabled={regLoading} className="btn-primary justify-center mt-2 py-3">
                {regLoading
                  ? <><span className="material-symbols-outlined text-base animate-spin">progress_activity</span> Creating account...</>
                  : <><span className="material-symbols-outlined text-base">person_add</span> Create Account</>
                }
              </button>

              <p className="text-center text-sm text-on-surface-variant mt-1">
                Already have an account?{' '}
                <button type="button" onClick={() => setTab('login')} className="text-primary font-semibold hover:underline">
                  Sign in
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default AuthPage
