import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { getPendingUsers, getAllUsers, approveUser, rejectUser } from '../api/adminApi'

const AdminDashboard = () => {
  const [tab, setTab] = useState('pending') // 'pending' | 'all'
  const [pendingUsers, setPendingUsers] = useState([])
  const [allUsers, setAllUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(null)
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  const token = localStorage.getItem('tbf_admin_token')

  const checkAuth = useCallback(() => {
    if (!token) {
      navigate('/admin/login')
    }
  }, [token, navigate])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  const fetchData = useCallback(async () => {
    if (!token) return
    setLoading(true)
    try {
      const [pendingRes, allRes] = await Promise.all([
        getPendingUsers(token),
        getAllUsers(token),
      ])
      setPendingUsers(pendingRes.data)
      setAllUsers(allRes.data)
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        handleLogout()
      }
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleApprove = async (userId, name) => {
    setActionLoading(userId + '_approve')
    try {
      await approveUser(userId, token)
      setMessage(`✅ ${name} has been approved successfully.`)
      fetchData()
    } catch (err) {
      setMessage('❌ Failed to approve user.')
    } finally {
      setActionLoading(null)
      setTimeout(() => setMessage(''), 4000)
    }
  }

  const handleReject = async (userId, name) => {
    if (!window.confirm(`Reject and permanently remove ${name}? This cannot be undone.`)) return
    setActionLoading(userId + '_reject')
    try {
      await rejectUser(userId, token)
      setMessage(`🗑️ ${name}'s registration has been rejected.`)
      fetchData()
    } catch (err) {
      setMessage('❌ Failed to reject user.')
    } finally {
      setActionLoading(null)
      setTimeout(() => setMessage(''), 4000)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('tbf_admin_token')
    localStorage.removeItem('tbf_admin')
    navigate('/admin/login')
  }

  const approvedUsers = allUsers.filter(u => u.isApproved)

  const UserCard = ({ user, showActions = false }) => (
    <div className="bg-white rounded-2xl border border-outline-variant/40 p-4 flex flex-col sm:flex-row gap-4 shadow-sm hover:shadow-md transition-shadow">
      <img
        src={user.profilePicture || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=E8F0FE&color=1A73E8`}
        alt={user.name}
        className="w-14 h-14 rounded-full object-cover border-2 border-primary/20 flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div>
            <h3 className="font-bold text-on-surface text-base">{user.name}</h3>
            <p className="text-on-surface-variant text-xs">@{user.username}</p>
          </div>
          {!showActions && (
            <span className="inline-flex items-center gap-1 text-xs bg-green-50 text-green-700 border border-green-200 rounded-full px-2 py-0.5 font-semibold">
              <span className="material-symbols-outlined text-xs">check_circle</span>
              Approved
            </span>
          )}
        </div>
        <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs text-on-surface-variant">
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">badge</span>
            {user.studentId}
          </span>
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">email</span>
            {user.email}
          </span>
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">school</span>
            {user.university}
          </span>
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">phone</span>
            {user.phone}
          </span>
          <span className="flex items-center gap-1 sm:col-span-2">
            <span className="material-symbols-outlined text-xs">account_balance</span>
            {user.faculty} &mdash; {user.department}
          </span>
        </div>
        {showActions && (
          <div className="flex gap-2 mt-3">
            <button
              onClick={() => handleApprove(user._id, user.name)}
              disabled={!!actionLoading}
              className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold px-3 py-1.5 rounded-xl transition-colors disabled:opacity-60"
            >
              {actionLoading === user._id + '_approve'
                ? <span className="material-symbols-outlined text-xs animate-spin">progress_activity</span>
                : <span className="material-symbols-outlined text-xs">check_circle</span>
              }
              Approve
            </button>
            <button
              onClick={() => handleReject(user._id, user.name)}
              disabled={!!actionLoading}
              className="flex items-center gap-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold px-3 py-1.5 rounded-xl transition-colors disabled:opacity-60"
            >
              {actionLoading === user._id + '_reject'
                ? <span className="material-symbols-outlined text-xs animate-spin">progress_activity</span>
                : <span className="material-symbols-outlined text-xs">delete</span>
              }
              Reject
            </button>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="glass-nav sticky top-0 z-30 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-2xl">admin_panel_settings</span>
            <div>
              <span className="font-extrabold text-on-surface text-lg leading-none">TBF-US Admin</span>
              <p className="text-xs text-on-surface-variant">Student Verification Portal</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-sm text-on-surface-variant hover:text-error transition-colors font-semibold"
          >
            <span className="material-symbols-outlined text-base">logout</span>
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Pending Approval', value: pendingUsers.length, icon: 'pending', color: 'text-amber-600 bg-amber-50 border-amber-200' },
            { label: 'Approved Students', value: approvedUsers.length, icon: 'check_circle', color: 'text-green-600 bg-green-50 border-green-200' },
            { label: 'Total Registrations', value: allUsers.length, icon: 'group', color: 'text-blue-600 bg-blue-50 border-blue-200' },
          ].map(stat => (
            <div key={stat.label} className={`rounded-2xl border p-4 flex flex-col items-center gap-1 ${stat.color}`}>
              <span className={`material-symbols-outlined text-2xl`}>{stat.icon}</span>
              <span className="text-2xl font-extrabold">{loading ? '…' : stat.value}</span>
              <span className="text-xs font-semibold text-center">{stat.label}</span>
            </div>
          ))}
        </div>

        {/* Flash message */}
        {message && (
          <div className="mb-4 bg-blue-50 border border-blue-200 text-blue-800 rounded-xl px-4 py-3 text-sm font-medium">
            {message}
          </div>
        )}

        {/* Tabs */}
        <div className="flex bg-white border border-outline-variant/40 rounded-xl p-1 mb-5 w-fit">
          <button
            onClick={() => setTab('pending')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab === 'pending' ? 'bg-primary text-white shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
          >
            <span className="material-symbols-outlined text-base">pending</span>
            Pending
            {pendingUsers.length > 0 && (
              <span className={`text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold ${tab === 'pending' ? 'bg-white text-primary' : 'bg-amber-500 text-white'}`}>
                {pendingUsers.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab('all')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab === 'all' ? 'bg-primary text-white shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
          >
            <span className="material-symbols-outlined text-base">group</span>
            All Students
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-16 text-on-surface-variant">
            <span className="material-symbols-outlined animate-spin text-3xl mr-2">progress_activity</span>
            Loading...
          </div>
        ) : tab === 'pending' ? (
          pendingUsers.length === 0 ? (
            <div className="text-center py-16 text-on-surface-variant">
              <span className="material-symbols-outlined text-5xl mb-3 block text-green-400">check_circle</span>
              <p className="font-semibold text-lg">All caught up!</p>
              <p className="text-sm">No pending registrations to review.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {pendingUsers.map(user => (
                <UserCard key={user._id} user={user} showActions />
              ))}
            </div>
          )
        ) : (
          allUsers.length === 0 ? (
            <div className="text-center py-16 text-on-surface-variant">
              <span className="material-symbols-outlined text-5xl mb-3 block">group</span>
              <p className="font-semibold text-lg">No registrations yet.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {allUsers.map(user => (
                <UserCard key={user._id} user={user} showActions={!user.isApproved} />
              ))}
            </div>
          )
        )}
      </main>
    </div>
  )
}

export default AdminDashboard
