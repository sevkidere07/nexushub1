import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'

export default function FriendsTab() {
  const { token, user } = useAuth()
  const [friends, setFriends] = useState([])
  const [requests, setRequests] = useState({ incoming: [], outgoing: [] })
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [selectedFriend, setSelectedFriend] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const messagesEndRef = useRef(null)
  const pollingRef = useRef(null)

  useEffect(() => {
    fetchFriends()
    fetchRequests()
    return () => { if (pollingRef.current) clearInterval(pollingRef.current) }
  }, [])

  useEffect(() => {
    if (selectedFriend) {
      fetchMessages(selectedFriend.id)
      if (pollingRef.current) clearInterval(pollingRef.current)
      pollingRef.current = setInterval(() => fetchMessages(selectedFriend.id), 2000)
    }
    return () => { if (pollingRef.current) clearInterval(pollingRef.current) }
  }, [selectedFriend])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function fetchFriends() {
    const res = await fetch('/api/friends', { headers: { Authorization: `Bearer ${token}` } })
    if (res.ok) setFriends(await res.json())
  }

  async function fetchRequests() {
    const res = await fetch('/api/friends/requests', { headers: { Authorization: `Bearer ${token}` } })
    if (res.ok) setRequests(await res.json())
  }

  async function fetchMessages(friendId) {
    const res = await fetch(`/api/messages/${friendId}`, { headers: { Authorization: `Bearer ${token}` } })
    if (res.ok) setMessages(await res.json())
  }

  async function handleSearch(q) {
    setSearchQuery(q)
    if (q.length < 2) { setSearchResults([]); return }
    const res = await fetch(`/api/users/search?q=${encodeURIComponent(q)}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.ok) setSearchResults(await res.json())
  }

  async function sendFriendRequest(toUserId) {
    await fetch('/api/friends/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ to_user_id: toUserId }),
    })
    fetchRequests()
    setSearchResults([])
    setSearchQuery('')
  }

  async function handleRequestAction(requestId, action) {
    await fetch(`/api/friends/requests/${requestId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ action }),
    })
    fetchRequests()
    fetchFriends()
  }

  async function sendMessage(e) {
    e.preventDefault()
    if (!newMessage.trim() || !selectedFriend) return
    await fetch(`/api/messages/${selectedFriend.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ content: newMessage }),
    })
    setNewMessage('')
    fetchMessages(selectedFriend.id)
  }

  return (
    <div className="flex h-[calc(100vh-120px)]">
      {/* Left Panel */}
      <div className={`${selectedFriend ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-80 border-r border-dark-border`}>
        {/* Search */}
        <div className="p-3 border-b border-dark-border">
          <button
            onClick={() => setShowSearch(!showSearch)}
            className="w-full px-4 py-2 bg-dark-card border border-dark-border rounded-lg text-gray-400 text-sm text-left hover:border-gray-600 transition-colors"
          >
            Kullanıcı Ara...
          </button>
        </div>

        {showSearch && (
          <div className="p-3 border-b border-dark-border bg-dark-card">
            <input
              type="text"
              value={searchQuery}
              onChange={e => handleSearch(e.target.value)}
              placeholder="Kullanıcı adı yazın..."
              autoFocus
              className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-white text-sm focus:outline-none focus:border-accent"
            />
            {searchResults.length > 0 && (
              <div className="mt-2 space-y-1">
                {searchResults.map(u => (
                  <div key={u.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-dark-hover">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-dark-bg border border-dark-border flex items-center justify-center overflow-hidden">
                        {u.avatar ? (
                          <img src={u.avatar} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-accent text-xs font-semibold">{u.username[0].toUpperCase()}</span>
                        )}
                      </div>
                      <span className="text-white text-sm">{u.username}</span>
                    </div>
                    <button
                      onClick={() => sendFriendRequest(u.id)}
                      className="px-2 py-1 bg-accent text-white text-xs rounded-md hover:bg-accent-hover transition-colors"
                    >
                      İstek Gönder
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Friend Requests */}
        {requests.incoming.length > 0 && (
          <div className="p-3 border-b border-dark-border">
            <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Gelen İstekler</h3>
            {requests.incoming.map(req => (
              <div key={req.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-dark-hover mb-1">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-dark-bg border border-dark-border flex items-center justify-center overflow-hidden">
                    {req.avatar ? (
                      <img src={req.avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-accent text-xs font-semibold">{req.username[0].toUpperCase()}</span>
                    )}
                  </div>
                  <span className="text-white text-sm">{req.username}</span>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => handleRequestAction(req.id, 'accept')}
                    className="px-2 py-1 bg-green-600 text-white text-xs rounded-md hover:bg-green-700"
                  >
                    Kabul
                  </button>
                  <button
                    onClick={() => handleRequestAction(req.id, 'decline')}
                    className="px-2 py-1 bg-red-600 text-white text-xs rounded-md hover:bg-red-700"
                  >
                    Reddet
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Friends List */}
        <div className="flex-1 overflow-y-auto p-3">
          <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Arkadaşlar ({friends.length})</h3>
          {friends.length === 0 ? (
            <p className="text-gray-600 text-sm text-center py-8">Henüz arkadaş yok</p>
          ) : (
            friends.map(friend => (
              <button
                key={friend.id}
                onClick={() => setSelectedFriend(friend)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl mb-1 transition-colors ${
                  selectedFriend?.id === friend.id ? 'bg-accent/10 border border-accent/30' : 'hover:bg-dark-hover'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-dark-bg border border-dark-border flex items-center justify-center overflow-hidden flex-shrink-0">
                  {friend.avatar ? (
                    <img src={friend.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-accent font-semibold text-sm">{friend.username[0].toUpperCase()}</span>
                  )}
                </div>
                <div className="text-left">
                  <p className="text-white text-sm font-medium">{friend.username}</p>
                  {friend.bio && <p className="text-gray-500 text-xs truncate max-w-[160px]">{friend.bio}</p>}
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Right Panel - Chat */}
      <div className={`${selectedFriend ? 'flex' : 'hidden md:flex'} flex-col flex-1`}>
        {selectedFriend ? (
          <>
            <div className="flex items-center gap-3 p-4 border-b border-dark-border bg-dark-card">
              <button
                onClick={() => setSelectedFriend(null)}
                className="md:hidden text-gray-400 hover:text-white mr-1"
              >
                ←
              </button>
              <div className="w-9 h-9 rounded-full bg-dark-bg border border-dark-border flex items-center justify-center overflow-hidden">
                {selectedFriend.avatar ? (
                  <img src={selectedFriend.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-accent font-semibold text-sm">{selectedFriend.username[0].toUpperCase()}</span>
                )}
              </div>
              <span className="font-heading font-semibold text-white">{selectedFriend.username}</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map(msg => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender_id === user.id ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] px-4 py-2 rounded-2xl ${
                      msg.sender_id === user.id
                        ? 'bg-accent text-white rounded-br-sm'
                        : 'bg-dark-card border border-dark-border text-gray-200 rounded-bl-sm'
                    }`}
                  >
                    <p className="text-sm">{msg.content}</p>
                    <p className={`text-xs mt-1 ${msg.sender_id === user.id ? 'text-white/60' : 'text-gray-500'}`}>
                      {new Date(msg.created_at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={sendMessage} className="p-3 border-t border-dark-border flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={e => setNewMessage(e.target.value)}
                placeholder="Mesaj yaz..."
                className="flex-1 px-4 py-3 bg-dark-card border border-dark-border rounded-xl text-white text-sm focus:outline-none focus:border-accent transition-colors"
              />
              <button
                type="submit"
                disabled={!newMessage.trim()}
                className="px-5 py-3 bg-accent hover:bg-accent-hover text-white font-medium rounded-xl transition-colors disabled:opacity-50"
              >
                Gönder
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-gray-600">Sohbet başlatmak için bir arkadaş seçin</p>
          </div>
        )}
      </div>
    </div>
  )
}
