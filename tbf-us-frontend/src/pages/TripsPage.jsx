import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import { getTrips } from '../api/tripsApi'
import { createRequest, getRequests } from '../api/requestsApi'
import { deleteTrip, updateTrip } from '../api/tripsApi'
import { jwtDecode } from '../utils/jwtDecode'
import MainLayout from '../layouts/MainLayout'
import TripCard from '../components/TripCard'
import LoadingSpinner from '../components/LoadingSpinner'
import Alert from '../components/Alert'
import ChatModal from '../components/ChatModal'
import { SL_CITIES } from '../utils/localization'

const TripsPage = () => {
  const { isAuthenticated, token } = useAuth()
  const { unreadSenders, refresh: refreshNotifs } = useNotifications()
  const navigate = useNavigate()
  const [trips, setTrips]         = useState([])
  const [requests, setRequests]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState('')
  const [success, setSuccess]     = useState('')
  const [chatTarget, setChatTarget] = useState(null)
  const [dismissedSenders, setDismissedSenders] = useState(new Set())

  // Filters
  const [filterFrom, setFilterFrom] = useState('')
  const [filterTo,   setFilterTo]   = useState('')
  const [filterStatus, setFilterStatus] = useState('Open')

  // Get logged-in user ID from token
  const currentUserId = (() => {
    if (!token) return null
    try { return jwtDecode(token).id } catch { return null }
  })()

  const fetchData = async () => {
    setLoading(true)
    try {
      const [tripsRes, reqRes] = await Promise.all([
        getTrips(),
        getRequests(),
      ])
      setTrips(tripsRes.data)
      setRequests(reqRes.data)
    } catch {
      setError('Failed to load trips. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const hasRequestedTrip = (tripId) =>
    requests.some(
      (r) => String(r.tripId) === String(tripId) && String(r.requesterId) === String(currentUserId),
    )

  const handleRequest = async (tripId) => {
    if (!isAuthenticated) return setError('Please sign in to request a trip.')
    try {
      await createRequest({ tripId })
      setSuccess('Request sent successfully!')
      setRequests((prev) => [...prev, { tripId, requesterId: currentUserId, status: 'Pending' }])
    } catch (err) {
      setError(err.response?.data || 'Could not send request.')
    }
  }

  const handleDelete = async (tripId) => {
    if (!confirm('Delete this trip? This cannot be undone.')) return
    try {
      await deleteTrip(tripId)
      setTrips((prev) => prev.filter((t) => t._id !== tripId))
      setSuccess('Trip deleted.')
    } catch {
      setError('Could not delete trip.')
    }
  }

  const handleClose = async (tripId) => {
    try {
      await updateTrip(tripId, { status: 'Closed' })
      setTrips((prev) => prev.map((t) => t._id === tripId ? { ...t, status: 'Closed' } : t))
      setSuccess('Trip closed.')
    } catch {
      setError('Could not close trip.')
    }
  }

  const openChatFromNotif = (sender) => {
    const req = requests.find((r) => String(r._id) === String(sender.requestId))
    if (!req) return
    const trip = trips.find((t) => String(t._id) === String(req.tripId))
    const isTripOwner = trip && String(trip.ownerId) === String(currentUserId)
    const isRequester = String(req.requesterId) === String(currentUserId)
    const partnerName = isTripOwner && !isRequester ? req.requesterName : req.tripOwnerName || sender.senderName || 'Travel Buddy'
    const partnerPic = isTripOwner && !isRequester ? req.requesterProfilePicture : req.tripOwnerProfilePicture || sender.senderProfilePicture || ''
    setChatTarget({ request: req, partnerName, partnerPic })
    setDismissedSenders((prev) => new Set([...prev, sender.senderId]))
    refreshNotifs()
  }

  const dismissSender = (senderId) => {
    setDismissedSenders((prev) => new Set([...prev, senderId]))
  }

  const visibleSenders = unreadSenders.filter((s) => !dismissedSenders.has(s.senderId))

  const filtered = trips.filter((t) => {
    const matchFrom   = !filterFrom   || t.from.toLowerCase().includes(filterFrom.toLowerCase())
    const matchTo     = !filterTo     || t.to.toLowerCase().includes(filterTo.toLowerCase())
    const matchStatus = !filterStatus || filterStatus === 'All' || t.status === filterStatus
    return matchFrom && matchTo && matchStatus
  })

  return (
    <MainLayout>
      {/* Header */}
      <div className="mb-6 fade-in">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface">Find a Travel Buddy</h1>
        <p className="text-on-surface-variant text-sm mt-1">Buddies from your university only — browse trips and request to join</p>
      </div>

      {/* DM Notification Panel */}
      {isAuthenticated && visibleSenders.length > 0 && (
        <div className="mb-5 fade-in">
          <div className="glass-card p-4 border border-primary/20 bg-primary/5">
            <div className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-primary text-lg">mark_chat_unread</span>
              <p className="text-sm font-bold text-primary">New messages from your travel partners</p>
            </div>
            <div className="flex flex-col gap-2">
              {visibleSenders.map((sender) => (
                <div key={sender.senderId}
                  className="flex items-center gap-3 bg-white/80 rounded-xl px-3 py-2.5 shadow-sm border border-outline-variant/20">
                  <div className="relative flex-shrink-0">
                    <img
                      src={sender.senderProfilePicture || `https://ui-avatars.com/api/?name=${encodeURIComponent(sender.senderName)}&background=E8F0FE&color=1A73E8`}
                      alt={sender.senderName}
                      className="w-10 h-10 rounded-full object-cover border-2 border-primary/30"
                    />
                    <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-on-surface truncate">{sender.senderName}</p>
                    <p className="text-xs text-outline truncate">{sender.latestMessage}</p>
                  </div>
                  {sender.unreadCount > 1 && (
                    <span className="flex-shrink-0 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                      {sender.unreadCount > 9 ? '9+' : sender.unreadCount}
                    </span>
                  )}
                  <button
                    onClick={() => openChatFromNotif(sender)}
                    className="flex-shrink-0 btn-primary text-xs py-1.5 px-3 rounded-xl flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-sm">chat</span>Reply
                  </button>
                  <button
                    onClick={() => dismissSender(sender.senderId)}
                    className="flex-shrink-0 text-outline hover:text-on-surface transition-colors p-1 rounded-lg hover:bg-surface-container"
                  >
                    <span className="material-symbols-outlined text-base">close</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="glass-card p-4 mb-6 fade-in">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3 text-outline text-xl pointer-events-none">trip_origin</span>
            <input
              type="text"
              placeholder="From (e.g. Colombo)"
              value={filterFrom}
              onChange={(e) => setFilterFrom(e.target.value)}
              className="input-field pl-10"
              list="from-cities"
            />
            <datalist id="from-cities">
              {SL_CITIES.map((c) => <option key={c} value={c} />)}
            </datalist>
          </div>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3 text-outline text-xl pointer-events-none">place</span>
            <input
              type="text"
              placeholder="To (e.g. Kandy)"
              value={filterTo}
              onChange={(e) => setFilterTo(e.target.value)}
              className="input-field pl-10"
              list="to-cities"
            />
            <datalist id="to-cities">
              {SL_CITIES.map((c) => <option key={c} value={c} />)}
            </datalist>
          </div>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3 text-outline text-xl pointer-events-none">filter_list</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input-field pl-10"
            >
              <option value="All">All Trips</option>
              <option value="Open">Open</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {error   && <Alert type="error"   message={error}   onClose={() => setError('')}   className="mb-4" />}
      {success && <Alert type="success" message={success} onClose={() => setSuccess('')} className="mb-4" />}

      {/* Results */}
      {loading ? (
        <LoadingSpinner text="Loading trips..." />
      ) : filtered.length === 0 ? (
        <div className="glass-card p-10 text-center fade-in">
          <span className="material-symbols-outlined text-5xl text-outline-variant mb-3">search_off</span>
          <p className="text-on-surface font-semibold">No trips found</p>
          <p className="text-sm text-on-surface-variant mt-1">Try adjusting your filters or be the first to post a trip!</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-outline mb-3">{filtered.length} trip{filtered.length !== 1 ? 's' : ''} found</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((trip) => (
              <TripCard
                key={trip._id}
                trip={trip}
                onRequest={handleRequest}
                onViewProfile={(userId) => userId && navigate(`/profile/${userId}`)}
                onDelete={handleDelete}
                onClose={handleClose}
                isOwner={isAuthenticated && trip.ownerId === currentUserId}
                requestSent={hasRequestedTrip(trip._id)}
              />
            ))}
          </div>
        </>
      )}

      {chatTarget && (
        <ChatModal
          request={chatTarget.request}
          partnerName={chatTarget.partnerName}
          partnerPic={chatTarget.partnerPic}
          onClose={() => { setChatTarget(null); refreshNotifs() }}
        />
      )}
    </MainLayout>
  )
}

export default TripsPage
