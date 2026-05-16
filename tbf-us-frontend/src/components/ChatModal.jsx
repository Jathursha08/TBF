import { useState, useEffect, useRef } from 'react'
import { getMessages, sendMessage } from '../api/messagesApi'
import { useAuth } from '../context/AuthContext'

const ChatModal = ({ request, partnerName, partnerPic, onClose }) => {
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)
  const selfId = user?.id?.toString() || user?._id?.toString()

  const load = async () => {
    try {
      const { data } = await getMessages(request._id)
      setMessages(data)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    const interval = setInterval(load, 3000)
    return () => clearInterval(interval)
  }, [request._id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!text.trim() || sending) return
    setSending(true)
    try {
      const { data } = await sendMessage(request._id, text.trim())
      setMessages((prev) => [...prev, data])
      setText('')
    } catch {
      // ignore
    } finally {
      setSending(false)
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ background: 'rgba(0,0,0,0.35)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="w-full sm:w-[420px] h-[520px] sm:h-[500px] flex flex-col rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl"
        style={{ background: 'rgba(255,255,255,0.97)' }}>
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-outline-variant/30 bg-white/80">
          <img
            src={partnerPic || `https://ui-avatars.com/api/?name=${encodeURIComponent(partnerName || 'Buddy')}&background=E8F0FE&color=1A73E8`}
            alt={partnerName}
            className="w-9 h-9 rounded-full object-cover border border-outline-variant/40"
          />
          <div className="flex-1 min-w-0">
            <p className="font-bold text-on-surface text-sm truncate">{partnerName || 'Travel Buddy'}</p>
            <p className="text-xs text-outline">Travel partner</p>
          </div>
          <button onClick={onClose} className="text-outline hover:text-on-surface transition-colors p-1 rounded-lg hover:bg-surface-container">
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2" style={{ background: '#f5f7ff' }}>
          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <span className="text-sm text-outline">Loading...</span>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-sm text-outline text-center">No messages yet.<br />Say hi to your travel buddy!</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = String(msg.senderId) === selfId
              return (
                <div key={msg._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] px-3 py-2 rounded-2xl text-sm shadow-sm ${
                    isMine
                      ? 'bg-primary text-white rounded-br-sm'
                      : 'bg-white text-on-surface rounded-bl-sm border border-outline-variant/20'
                  }`}>
                    {!isMine && (
                      <p className="text-xs font-semibold mb-0.5" style={{ color: '#004ac6', opacity: 0.8 }}>{msg.senderName}</p>
                    )}
                    <p style={{ wordBreak: 'break-word' }}>{msg.text}</p>
                    <p className={`text-xs mt-1 ${isMine ? 'text-white/70' : 'text-outline'}`}>
                      {new Date(msg.createdAt).toLocaleTimeString('en-LK', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              )
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="flex items-center gap-2 px-3 py-3 border-t border-outline-variant/30 bg-white/90">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
            placeholder="Type a message..."
            className="flex-1 resize-none rounded-xl border border-outline-variant/50 px-3 py-2 text-sm focus:outline-none focus:border-primary bg-surface-container/50"
            style={{ maxHeight: 80 }}
          />
          <button
            onClick={handleSend}
            disabled={!text.trim() || sending}
            className="btn-primary py-2 px-3 rounded-xl"
          >
            <span className="material-symbols-outlined text-base">send</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default ChatModal
