import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getUser, updateUser, deleteUser, addRating } from '../api/usersApi'
import { getRequests } from '../api/requestsApi'
import { getTrips } from '../api/tripsApi'
import MainLayout from '../layouts/MainLayout'
import FormInput from '../components/FormInput'
import Alert from '../components/Alert'
import LoadingSpinner from '../components/LoadingSpinner'
import ChatModal from '../components/ChatModal'
import { isValidSLPhone } from '../utils/localization'
import { jwtDecode } from '../utils/jwtDecode'

const YEAR_OPTIONS = ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year', 'Postgraduate']
const GENDER_OPTIONS = ['', 'Male', 'Female', 'Non-binary', 'Prefer not to say']
const COMMON_LANGUAGES = ['English', 'Sinhala', 'Tamil', 'French', 'Arabic', 'Hindi', 'Mandarin', 'German', 'Japanese']

const StarRating = ({ value, onChange, readonly = false }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map((star) => (
      <button
        key={star}
        type="button"
        disabled={readonly}
        onClick={() => onChange && onChange(star)}
        className={`text-2xl transition-colors ${star <= value ? 'text-yellow-400' : 'text-outline/30'} ${!readonly ? 'hover:text-yellow-400 cursor-pointer' : 'cursor-default'}`}
      >
        ★
      </button>
    ))}
  </div>
)

const avgRating = (ratings) => {
  if (!ratings || ratings.length === 0) return 0
  return (ratings.reduce((s, r) => s + r.score, 0) / ratings.length).toFixed(1)
}

const ProfilePage = () => {
  const { userId } = useParams()
  const navigate = useNavigate()
  const { user: authUser, token, mergeUser, logout } = useAuth()

  const selfId = authUser?.id?.toString?.() || authUser?._id?.toString?.()
  const isViewingOther = Boolean(userId && userId !== selfId)

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // For partner check
  const [isAcceptedPartner, setIsAcceptedPartner] = useState(false)
  const [partnerRequest, setPartnerRequest] = useState(null)
  const [chatOpen, setChatOpen] = useState(false)

  // Rating state
  const [ratingScore, setRatingScore] = useState(0)
  const [ratingComment, setRatingComment] = useState('')
  const [ratingSubmitting, setRatingSubmitting] = useState(false)

  const [form, setForm] = useState({
    name: '', studentId: '', email: '', phone: '',
    university: '', faculty: '', department: '',
    yearOfStudy: '', gender: '', languages: [],
    profilePicture: '', newPassword: '', confirmPassword: '',
  })
  const [saving, setSaving] = useState(false)
  const [previewUrl, setPreviewUrl] = useState('')
  const [langInput, setLangInput] = useState('')

  const load = async () => {
    const id = isViewingOther ? userId : selfId
    if (!id) { setLoading(false); return }
    setLoading(true)
    setError('')
    try {
      const { data } = await getUser(id)
      setProfile(data)
      if (!isViewingOther) {
        setForm({
          name: data.name || '', studentId: data.studentId || '',
          email: data.email || '', phone: data.phone || '',
          university: data.university || '', faculty: data.faculty || '',
          department: data.department || '', yearOfStudy: data.yearOfStudy || '',
          gender: data.gender || '', languages: data.languages || [],
          profilePicture: data.profilePicture || '',
          newPassword: '', confirmPassword: '',
        })
        setPreviewUrl(data.profilePicture || '')
      }
    } catch (err) {
      setError(typeof err.response?.data === 'string' ? err.response.data : 'Could not load profile.')
    } finally {
      setLoading(false)
    }
  }

  const checkPartner = async () => {
    if (!isViewingOther || !userId) return
    try {
      const currentUserId = selfId || (token ? jwtDecode(token).id : null)
      if (!currentUserId) return

      const [reqRes, tripsRes] = await Promise.all([getRequests(), getTrips()])
      const trips = tripsRes.data

      const accepted = reqRes.data.find((r) => {
        if (r.status !== 'Accepted') return false
        const trip = trips.find((t) => String(t._id) === String(r.tripId))
        if (!trip) return false
        const tripOwnerId = String(trip.ownerId)
        const requesterId = String(r.requesterId)
        return (
          (requesterId === String(currentUserId) && tripOwnerId === String(userId)) ||
          (requesterId === String(userId) && tripOwnerId === String(currentUserId))
        )
      })

      setIsAcceptedPartner(!!accepted)
      setPartnerRequest(accepted || null)
    } catch {
      // ignore
    }
  }

  useEffect(() => { load() }, [userId, selfId, isViewingOther])
  useEffect(() => { checkPartner() }, [userId, selfId, isViewingOther])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const toggleLanguage = (lang) => {
    setForm((f) => ({
      ...f,
      languages: f.languages.includes(lang)
        ? f.languages.filter((l) => l !== lang)
        : [...f.languages, lang],
    }))
  }

  const addCustomLang = () => {
    const trimmed = langInput.trim()
    if (trimmed && !form.languages.includes(trimmed)) {
      setForm((f) => ({ ...f, languages: [...f.languages, trimmed] }))
    }
    setLangInput('')
  }

  const handlePhoto = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return setError('Please choose an image file.')
    if (file.size > 2 * 1024 * 1024) return setError('Image must be 2MB or smaller.')
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result
      setForm((f) => ({ ...f, profilePicture: dataUrl }))
      setPreviewUrl(dataUrl)
      setError('')
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setError(''); setSuccess('')
    if (!isValidSLPhone(form.phone)) return setError('Enter a valid Sri Lankan phone number.')
    if (form.newPassword && form.newPassword !== form.confirmPassword) return setError('New passwords do not match.')
    if (form.newPassword && form.newPassword.length < 6) return setError('New password must be at least 6 characters.')
    if (!form.profilePicture?.trim()) return setError('Profile picture is required.')

    setSaving(true)
    try {
      const payload = {
        name: form.name, studentId: form.studentId, email: form.email, phone: form.phone,
        university: form.university, faculty: form.faculty, department: form.department,
        yearOfStudy: form.yearOfStudy, gender: form.gender, languages: form.languages,
        profilePicture: form.profilePicture,
      }
      if (form.newPassword) payload.newPassword = form.newPassword

      const { data } = await updateUser(selfId, payload)
      mergeUser({
        id: data.id || data._id, username: data.username, name: data.name,
        studentId: data.studentId, email: data.email, phone: data.phone,
        university: data.university, faculty: data.faculty, department: data.department,
        yearOfStudy: data.yearOfStudy, gender: data.gender, languages: data.languages,
        profilePicture: data.profilePicture || '',
      })
      setSuccess('Profile updated.')
      setForm((f) => ({ ...f, newPassword: '', confirmPassword: '' }))
    } catch (err) {
      setError(typeof err.response?.data === 'string' ? err.response.data : 'Could not update profile.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Delete your account and all associated data? This cannot be undone.')) return
    try {
      await deleteUser(selfId); logout(); navigate('/')
    } catch { setError('Could not delete account.') }
  }

  const handleRating = async (e) => {
    e.preventDefault()
    if (!ratingScore) return setError('Please select a star rating.')
    setRatingSubmitting(true)
    try {
      await addRating(userId, { score: ratingScore, comment: ratingComment })
      setSuccess('Rating submitted!')
      setRatingScore(0); setRatingComment('')
      load()
    } catch (err) {
      setError(typeof err.response?.data === 'string' ? err.response.data : 'Could not submit rating.')
    } finally {
      setRatingSubmitting(false)
    }
  }

  if (loading) return <MainLayout><LoadingSpinner text="Loading profile..." /></MainLayout>

  // ── Other user's profile view ──
  if (isViewingOther && profile) {
    return (
      <MainLayout>
        <div className="max-w-lg mx-auto fade-in">
          <Link to="/trips" className="text-sm text-primary font-semibold inline-flex items-center gap-1 mb-4">
            <span className="material-symbols-outlined text-base">arrow_back</span>Back to Find Buddy
          </Link>

          <div className="glass-card p-6 sm:p-8">
            {/* Avatar + name */}
            <div className="flex flex-col items-center text-center mb-6">
              <img
                src={profile.profilePicture || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=E8F0FE&color=1A73E8`}
                alt={profile.name}
                className="w-28 h-28 rounded-full object-cover border-4 border-primary/20 mb-3"
              />
              <h1 className="text-2xl font-extrabold text-on-surface">{profile.name}</h1>
              {profile.username && <p className="text-sm text-outline mt-0.5">@{profile.username}</p>}

              {/* Avg rating */}
              {profile.ratings?.length > 0 && (
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="text-yellow-400 text-lg">★</span>
                  <span className="font-bold text-on-surface">{avgRating(profile.ratings)}</span>
                  <span className="text-sm text-outline">({profile.ratings.length} review{profile.ratings.length !== 1 ? 's' : ''})</span>
                </div>
              )}

              {/* Message button */}
              {isAcceptedPartner && partnerRequest && (
                <button
                  onClick={() => setChatOpen(true)}
                  className="btn-primary mt-4 py-2.5 px-6"
                >
                  <span className="material-symbols-outlined text-base">chat</span>
                  Message
                </button>
              )}
            </div>

            {/* Profile info */}
            <div className="space-y-3 bg-surface-container/60 rounded-xl p-4 mb-4">
              <InfoRow icon="school" label="University" value={profile.university} />
              <InfoRow icon="account_balance" label="Faculty" value={profile.faculty} />
              <InfoRow icon="menu_book" label="Department" value={profile.department} />
              {profile.yearOfStudy && <InfoRow icon="calendar_today" label="Year of Study" value={profile.yearOfStudy} />}
              {profile.gender && <InfoRow icon="person" label="Gender" value={profile.gender} />}
              {profile.languages?.length > 0 && (
                <div className="flex items-start gap-2 text-sm">
                  <span className="material-symbols-outlined text-outline text-base mt-0.5">translate</span>
                  <div>
                    <span className="font-semibold text-on-surface">Languages: </span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {profile.languages.map((l) => (
                        <span key={l} className="bg-primary/10 text-primary text-xs font-semibold px-2 py-0.5 rounded-full">{l}</span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Ratings/Reviews section */}
            <div className="mt-4">
              <h2 className="font-bold text-on-surface mb-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-base">star</span>
                Reviews
                {profile.ratings?.length > 0 && (
                  <span className="text-xs font-normal text-outline ml-auto">{profile.ratings.length} total</span>
                )}
              </h2>

              {profile.ratings?.length === 0 && (
                <p className="text-sm text-outline">No reviews yet.</p>
              )}
              <div className="flex flex-col gap-3 mb-4">
                {(profile.ratings || []).map((r, i) => (
                  <div key={i} className="bg-surface-container/50 rounded-xl p-3 border border-outline-variant/20">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-semibold text-on-surface">{r.fromUserName || 'Anonymous'}</span>
                      <StarRating value={r.score} readonly />
                    </div>
                    {r.comment && <p className="text-sm text-on-surface-variant">{r.comment}</p>}
                    <p className="text-xs text-outline mt-1">
                      {r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-LK') : ''}
                    </p>
                  </div>
                ))}
              </div>

              {/* Rate this partner (only if accepted) */}
              {isAcceptedPartner && (
                <div className="border-t border-outline-variant/30 pt-4">
                  <p className="text-sm font-bold text-on-surface mb-2">Leave a Review</p>
                  {error && <p className="text-xs text-red-600 mb-2">{error}</p>}
                  {success && <p className="text-xs text-green-600 mb-2">{success}</p>}
                  <form onSubmit={handleRating} className="flex flex-col gap-3">
                    <StarRating value={ratingScore} onChange={setRatingScore} />
                    <textarea
                      value={ratingComment}
                      onChange={(e) => setRatingComment(e.target.value)}
                      rows={2}
                      placeholder="Write a comment (optional)..."
                      className="input-field resize-none py-2"
                    />
                    <button type="submit" disabled={ratingSubmitting} className="btn-primary py-2 justify-center">
                      {ratingSubmitting ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>

        {chatOpen && partnerRequest && (
          <ChatModal
            request={partnerRequest}
            partnerName={profile.name}
            partnerPic={profile.profilePicture}
            onClose={() => setChatOpen(false)}
          />
        )}
      </MainLayout>
    )
  }

  // ── Own profile edit view ──
  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto fade-in">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface mb-1">My Profile</h1>
        <p className="text-on-surface-variant text-sm mb-6">Update your details or delete your account</p>

        {error && <Alert type="error" message={error} onClose={() => setError('')} className="mb-4" />}
        {success && <Alert type="success" message={success} onClose={() => setSuccess('')} className="mb-4" />}

        <div className="glass-card p-6 sm:p-8">
          <form onSubmit={handleSave} className="flex flex-col gap-4">
            {/* Photo */}
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <img
                src={previewUrl || form.profilePicture || 'https://ui-avatars.com/api/?name=User&background=E8F0FE&color=1A73E8'}
                alt="Preview"
                className="w-24 h-24 rounded-full object-cover border border-outline-variant/40"
              />
              <div className="flex-1 w-full">
                <label className="text-sm font-semibold text-on-surface mb-1.5 block">
                  Profile picture <span className="text-error">*</span>
                </label>
                <input type="file" accept="image/*" onChange={handlePhoto}
                  className="text-sm text-on-surface-variant file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-primary-fixed file:text-primary file:font-semibold" />
                <p className="text-xs text-outline mt-1">JPG or PNG, max 2MB</p>
              </div>
            </div>

            <FormInput label="Full Name" name="name" value={form.name} onChange={handleChange} icon="person" required />
            <FormInput label="Student ID" name="studentId" value={form.studentId} onChange={handleChange} icon="badge" required />
            <FormInput label="University" name="university" value={form.university} onChange={handleChange} icon="school" required />
            <FormInput label="Faculty" name="faculty" value={form.faculty} onChange={handleChange} icon="account_balance" required />
            <FormInput label="Department" name="department" value={form.department} onChange={handleChange} icon="menu_book" required />
            <FormInput label="Email" type="email" name="email" value={form.email} onChange={handleChange} icon="email" required />
            <FormInput label="Phone" type="tel" name="phone" value={form.phone} onChange={handleChange} icon="phone" required />

            {/* Year of Study */}
            <FormInput label="Year of Study" name="yearOfStudy" value={form.yearOfStudy} onChange={handleChange} icon="calendar_today">
              <option value="">Select year</option>
              {YEAR_OPTIONS.map((y) => <option key={y} value={y}>{y}</option>)}
            </FormInput>

            {/* Gender (optional) */}
            <FormInput label="Gender (optional)" name="gender" value={form.gender} onChange={handleChange} icon="person">
              {GENDER_OPTIONS.map((g) => <option key={g} value={g}>{g || '— Select (optional) —'}</option>)}
            </FormInput>

            {/* Languages */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-on-surface">Languages Spoken</label>
              <div className="flex flex-wrap gap-2 mb-1">
                {COMMON_LANGUAGES.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => toggleLanguage(lang)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                      form.languages.includes(lang)
                        ? 'bg-primary text-white border-primary'
                        : 'bg-surface-container text-on-surface-variant border-outline-variant/40 hover:border-primary/50'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={langInput}
                  onChange={(e) => setLangInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomLang() } }}
                  placeholder="Add other language..."
                  className="input-field flex-1 py-2 text-sm"
                />
                <button type="button" onClick={addCustomLang} className="btn-secondary py-2 px-3 text-sm">Add</button>
              </div>
              {form.languages.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1">
                  {form.languages.map((l) => (
                    <span key={l} className="bg-primary/10 text-primary text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                      {l}
                      <button type="button" onClick={() => toggleLanguage(l)} className="hover:text-red-500 leading-none">×</button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-outline-variant/30 pt-4 mt-2">
              <p className="text-sm font-semibold text-on-surface mb-2">Change password (optional)</p>
              <FormInput label="New password" type="password" name="newPassword" value={form.newPassword} onChange={handleChange} icon="lock" placeholder="Leave blank to keep current" />
              <FormInput label="Confirm new password" type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} icon="lock_reset" />
            </div>

            <button type="submit" disabled={saving} className="btn-primary justify-center py-3">
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-outline-variant/30">
            <p className="text-sm text-on-surface-variant mb-3">Danger zone</p>
            <button type="button" onClick={handleDelete}
              className="w-full flex items-center justify-center gap-2 text-error border border-error/30 rounded-xl bg-error/5 hover:bg-error/10 py-3 font-semibold text-sm">
              <span className="material-symbols-outlined text-base">delete_forever</span>Delete my account
            </button>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}

const InfoRow = ({ icon, label, value }) => (
  <p className="text-sm flex items-center gap-2">
    <span className="material-symbols-outlined text-outline text-base">{icon}</span>
    <span className="font-semibold text-on-surface">{label}:</span>
    <span className="text-on-surface-variant">{value || '—'}</span>
  </p>
)

export default ProfilePage
