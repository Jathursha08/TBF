import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import { getTrips, deleteTrip, updateTrip } from '../api/tripsApi'
import { getRequests, updateRequest, markAcceptedSeen } from '../api/requestsApi'
import { jwtDecode } from '../utils/jwtDecode'
import MainLayout from '../layouts/MainLayout'
import LoadingSpinner from '../components/LoadingSpinner'
import Alert from '../components/Alert'
import ChatModal from '../components/ChatModal'
import { formatCostOptional, formatDateLK } from '../utils/localization'

const Dashboard = () => {
  const { token } = useAuth()
  const { refresh: refreshNotifs } = useNotifications()
  const location = useLocation()

  const [trips, setTrips] = useState([])
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(location.state?.tripPosted ? 'Trip posted successfully!' : '')
  const [chatTarget, setChatTarget] = useState(null) // { request, partnerName, partnerPic }

  const currentUserId = (() => {
    if (!token) return null
    try { return jwtDecode(token).id } catch { return null }
  })()

  const fetchData = async () => {
    setLoading(true)
    try {
      const [tripsRes, reqRes] = await Promise.all([getTrips(), getRequests()])
      setTrips(tripsRes.data)
      setRequests(reqRes.data)
    } catch {
      setError('Failed to load dashboard data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const myTrips = trips.filter((t) => String(t.ownerId) === String(currentUserId))
  const allRequests = requests

  const handleDeleteTrip = async (id) => {
    if (!confirm('Delete this trip?')) return
    try {
      await deleteTrip(id); setTrips((prev) => prev.filter((t) => t._id !== id)); setSuccess('Trip deleted.')
    } catch { setError('Could not delete trip.') }
  }

  const handleCloseTrip = async (id) => {
    try {
      await updateTrip(id, { status: 'Closed' })
      setTrips((prev) => prev.map((t) => t._id === id ? { ...t, status: 'Closed' } : t))
      setSuccess('Trip closed.')
    } catch { setError('Could not close trip.') }
  }

  const handleUpdateRequest = async (id, status) => {
    try {
      await updateRequest(id, { status })
      setRequests((prev) => prev.map((r) => r._id === id ? { ...r, status } : r))
      setSuccess(`Request ${status.toLowerCase()}.`)
      refreshNotifs()
    } catch { setError('Could not update request.') }
  }

  const handleMarkSeen = async (req) => {
    try {
      await markAcceptedSeen(req._id)
      setRequests((prev) => prev.map((r) => r._id === req._id ? { ...r, acceptedSeenByRequester: true } : r))
      refreshNotifs()
    } catch { /* ignore */ }
  }

  const openChat = (req) => {
    const trip = trips.find((t) => String(t._id) === String(req.tripId))
    const isTripOwner = trip && String(trip.ownerId) === String(currentUserId)
    const isRequester = String(req.requesterId) === String(currentUserId)
    const partnerName = isTripOwner && !isRequester ? req.requesterName : req.tripOwnerName || 'Travel Buddy'
    const partnerPic = isTripOwner && !isRequester ? req.requesterProfilePicture : req.tripOwnerProfilePicture || ''
    setChatTarget({ request: req, partnerName, partnerPic })
    // mark accepted notification as seen when they open chat
    if (isRequester && req.status === 'Accepted' && !req.acceptedSeenByRequester) {
      handleMarkSeen(req)
    }
  }

  const statusBadge = (status) => {
    const map = { Pending: 'status-pending', Accepted: 'status-accepted', Rejected: 'status-closed', Open: 'status-open', Closed: 'status-closed' }
    return `text-xs font-semibold px-2.5 py-1 rounded-full ${map[status] || 'bg-surface-container text-outline'}`
  }

  // Count unseen accepted notifications for ME as requester
  const unseenAccepted = requests.filter(
    (r) => String(r.requesterId) === String(currentUserId) && r.status === 'Accepted' && !r.acceptedSeenByRequester
  )

  return (
    <MainLayout>
      <div className="fade-in">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface">Dashboard</h1>
            <p className="text-on-surface-variant text-sm mt-1">Manage your trips and join requests</p>
          </div>
          <Link to="/post-trip" className="btn-primary text-sm py-2.5">
            <span className="material-symbols-outlined text-base">add</span>Post Trip
          </Link>
        </div>

        {error   && <Alert type="error"   message={error}   onClose={() => setError('')}   />}
        {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

        {/* Accepted notifications banner */}
        {unseenAccepted.length > 0 && (
          <div className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 flex items-start gap-3">
            <span className="material-symbols-outlined text-green-600 text-xl mt-0.5">check_circle</span>
            <div className="flex-1">
              <p className="font-bold text-green-800 text-sm">
                🎉 {unseenAccepted.length} request{unseenAccepted.length > 1 ? 's' : ''} accepted!
              </p>
              <p className="text-green-700 text-xs mt-0.5">
                Your travel buddy request{unseenAccepted.length > 1 ? 's were' : ' was'} accepted. You can now message your buddy.
              </p>
              <div className="flex flex-wrap gap-2 mt-2">
                {unseenAccepted.map((r) => {
                  const trip = trips.find((t) => String(t._id) === String(r.tripId))
                  return (
                    <button key={r._id} onClick={() => openChat(r)}
                      className="text-xs bg-green-600 text-white font-semibold px-3 py-1.5 rounded-xl flex items-center gap-1 hover:bg-green-700 transition-colors">
                      <span className="material-symbols-outlined text-sm">chat</span>
                      {trip ? `${trip.from} → ${trip.to}` : 'Message Buddy'}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <LoadingSpinner text="Loading dashboard..." />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
            {/* My trips */}
            <section>
              <h2 className="text-lg font-bold text-on-surface mb-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">route</span>My Trips
                <span className="text-xs font-normal text-outline ml-auto">{myTrips.length} total</span>
              </h2>
              {myTrips.length === 0 ? (
                <div className="glass-card p-6 text-center">
                  <p className="text-on-surface-variant text-sm">You have not posted a trip yet.</p>
                  <Link to="/post-trip" className="text-primary text-sm font-semibold hover:underline mt-2 inline-block">Post a trip →</Link>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {myTrips.map((trip) => (
                    <div key={trip._id} className="glass-card p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <p className="font-bold text-on-surface text-sm">{trip.from} → {trip.to}</p>
                          <p className="text-xs text-outline mt-0.5">
                            {formatDateLK(trip.travelDate)} · {trip.vehicleType}
                            {trip.costPerPerson != null && trip.costPerPerson !== '' && !Number.isNaN(Number(trip.costPerPerson))
                              ? ` · ${formatCostOptional(trip.costPerPerson)}/person` : ''}
                          </p>
                        </div>
                        <span className={statusBadge(trip.status || 'Open')}>{trip.status || 'Open'}</span>
                      </div>
                      <div className="flex items-center gap-1.5 pt-1">
                        <div className="flex gap-1 ml-auto">
                          {(trip.status || 'Open') === 'Open' && (
                            <button onClick={() => handleCloseTrip(trip._id)} className="text-xs btn-secondary py-1.5 px-3">
                              <span className="material-symbols-outlined text-sm">lock</span>Close
                            </button>
                          )}
                          <button onClick={() => handleDeleteTrip(trip._id)}
                            className="text-xs py-1.5 px-3 text-error border border-error/20 rounded-xl bg-error/5 hover:bg-error/10 transition-colors font-semibold flex items-center gap-1">
                            <span className="material-symbols-outlined text-sm">delete</span>Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* All Join Requests */}
            <section>
              <h2 className="text-lg font-bold text-on-surface mb-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">people</span>Join Requests
                <span className="text-xs font-normal text-outline ml-auto">{allRequests.length} total</span>
              </h2>
              {allRequests.length === 0 ? (
                <div className="glass-card p-6 text-center">
                  <p className="text-on-surface-variant text-sm">No requests yet.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {allRequests.map((req) => {
                    const trip = trips.find((t) => String(t._id) === String(req.tripId))
                    const isTripOwner = trip && String(trip.ownerId) === String(currentUserId)
                    const isRequester = String(req.requesterId) === String(currentUserId)
                    const isAccepted = req.status === 'Accepted'
                    const showNewBadge = isRequester && isAccepted && !req.acceptedSeenByRequester

                    return (
                      <div key={req._id} className={`glass-card p-4 ${showNewBadge ? 'ring-2 ring-green-400/60' : ''}`}>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-start gap-2 min-w-0">
                            {isTripOwner && !isRequester && (
                              <img
                                src={req.requesterProfilePicture || `https://ui-avatars.com/api/?name=Buddy&background=E8F0FE&color=1A73E8`}
                                alt="" className="w-10 h-10 rounded-full object-cover border border-outline-variant/40 flex-shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              {trip ? (
                                <p className="font-bold text-on-surface text-sm">{trip.from} → {trip.to}</p>
                              ) : (
                                <p className="font-bold text-on-surface text-sm text-outline">Trip #{req.tripId?.slice(-6)}</p>
                              )}
                              <p className="text-xs text-outline mt-0.5">
                                {isRequester && !isTripOwner && 'Your request to join'}
                                {isTripOwner && !isRequester && (
                                  <>Request from <span className="font-semibold text-on-surface">{req.requesterName || 'Buddy'}</span></>
                                )}
                                {isRequester && isTripOwner && 'Your trip request'}
                              </p>
                              {/* Date info: request posted + travel date */}
                              <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
                                {req.createdAt && (
                                  <span className="inline-flex items-center gap-1 text-xs text-outline">
                                    <span className="material-symbols-outlined text-sm" style={{fontSize:'13px'}}>schedule</span>
                                    Sent {formatDateLK(req.createdAt)}
                                  </span>
                                )}
                                {(req.tripTravelDate || (trip && trip.travelDate)) && (
                                  <span className="inline-flex items-center gap-1 text-xs text-primary font-semibold">
                                    <span className="material-symbols-outlined text-sm" style={{fontSize:'13px'}}>flight_takeoff</span>
                                    Travel {formatDateLK(req.tripTravelDate || trip?.travelDate)}
                                  </span>
                                )}
                              </div>
                              {showNewBadge && (
                                <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded-full mt-1">
                                  <span className="material-symbols-outlined text-sm">notifications</span>Accepted!
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <span className={statusBadge(req.status)}>{req.status}</span>
                            {/* Message button for accepted requests */}
                            {isAccepted && (
                              <button onClick={() => openChat(req)}
                                className="text-xs bg-primary/10 text-primary font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1 hover:bg-primary/20 transition-colors">
                                <span className="material-symbols-outlined text-sm">chat</span>Message
                              </button>
                            )}
                          </div>
                        </div>

                        {req.status === 'Pending' && isTripOwner && !isRequester && (
                          <div className="flex gap-2 mt-2">
                            <button onClick={() => handleUpdateRequest(req._id, 'Accepted')}
                              className="flex-1 text-xs py-1.5 px-3 bg-green-50 text-green-700 border border-green-200 rounded-xl font-semibold hover:bg-green-100 transition-colors flex items-center justify-center gap-1">
                              <span className="material-symbols-outlined text-sm">check</span>Accept
                            </button>
                            <button onClick={() => handleUpdateRequest(req._id, 'Rejected')}
                              className="flex-1 text-xs py-1.5 px-3 text-error border border-error/20 rounded-xl bg-error/5 hover:bg-error/10 transition-colors font-semibold flex items-center justify-center gap-1">
                              <span className="material-symbols-outlined text-sm">close</span>Reject
                            </button>
                          </div>
                        )}

                        {/* View partner profile for accepted requests */}
                        {isAccepted && (
                          <div className="mt-2 pt-2 border-t border-outline-variant/20">
                            {isTripOwner && !isRequester && (
                              <Link to={`/profile/${req.requesterId}`}
                                className="text-xs text-primary font-semibold flex items-center gap-1 hover:underline">
                                <span className="material-symbols-outlined text-sm">person</span>View {req.requesterName}'s profile
                              </Link>
                            )}
                            {isRequester && !isTripOwner && req.tripOwnerId && (
                              <Link to={`/profile/${req.tripOwnerId}`}
                                className="text-xs text-primary font-semibold flex items-center gap-1 hover:underline">
                                <span className="material-symbols-outlined text-sm">person</span>View trip owner's profile
                              </Link>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      {chatTarget && (
        <ChatModal
          request={chatTarget.request}
          partnerName={chatTarget.partnerName}
          partnerPic={chatTarget.partnerPic}
          onClose={() => setChatTarget(null)}
        />
      )}
    </MainLayout>
  )
}

export default Dashboard
