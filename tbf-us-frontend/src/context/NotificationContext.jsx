import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'
import { getRequests } from '../api/requestsApi'
import { getUnreadCount, getUnreadSenders } from '../api/messagesApi'
import { jwtDecode } from '../utils/jwtDecode'

const NotificationContext = createContext({ acceptedCount: 0, unreadMessages: 0, unreadSenders: [], refresh: () => {} })

export const NotificationProvider = ({ children }) => {
  const { token, isAuthenticated } = useAuth()
  const [acceptedCount, setAcceptedCount] = useState(0)
  const [unreadMessages, setUnreadMessages] = useState(0)
  const [unreadSenders, setUnreadSenders] = useState([])

  const refresh = useCallback(async () => {
    if (!isAuthenticated || !token) {
      setAcceptedCount(0)
      setUnreadMessages(0)
      setUnreadSenders([])
      return
    }
    try {
      let userId = null
      try { userId = jwtDecode(token).id } catch { return }

      const [reqRes, msgRes, sendersRes] = await Promise.all([
        getRequests(),
        getUnreadCount(),
        getUnreadSenders(),
      ])

      // Count accepted requests where I'm the requester and haven't seen the notification
      const accepted = reqRes.data.filter(
        (r) => String(r.requesterId) === String(userId) &&
               r.status === 'Accepted' &&
               !r.acceptedSeenByRequester
      )
      setAcceptedCount(accepted.length)
      setUnreadMessages(msgRes.data.count || 0)
      setUnreadSenders(sendersRes.data.senders || [])
    } catch {
      // silently fail
    }
  }, [token, isAuthenticated])

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, 10000)
    return () => clearInterval(interval)
  }, [refresh])

  return (
    <NotificationContext.Provider value={{ acceptedCount, unreadMessages, unreadSenders, refresh }}>
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotifications = () => useContext(NotificationContext)

