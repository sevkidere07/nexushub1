import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export default function AdminPanel() {
  const [pending, setPending] = useState([])
  const [allUsers, setAllUsers] = useState([])
  const [tab, setTab] = useState('pending')
  const navigate = useNavigate()
  const token = localStorage.getItem('nexus_admin_token')

  useEffect(() => {
    if (!token) {
      navigate('/admin')
      return
    }
    fetchData()
  }, [])

  async function fetchData() {
    try {
      const [pRes, aRes] = await Promise.all([
        fetch('/api/admin/pending-users', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/all-users', { headers: { Authorization: `Bearer ${token}` } }),
      ])
      if (!pRes.ok) { navigate('/admin'); return }
      setPending(await pRes.json())
      setAllUsers(await aRes.json())
    } catch {
      navigate('/admin')
    }
  }

  async function handleAction(userId, action) {
    await fetch(`/api/admin/${action}/${userId}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
    })
    fetchData()
  }

  function logout() {
    localStorage.removeItem('nexus_admin_token')
    navigate('/admin')
  }

  return (
    <div className="min-h-screen bg-dark-bg p-4 md:p-8">
      <div className="max-w-4xl mx-auto fade-in">
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="font-heading text-2xl font-bold text-white">
            Nexus<span className="text-accent">Hub</span>
            <span className="text-gray-500 text-sm ml-2">Admin</span>
          </Link>
          <button onClick={logout} className="text-gray-400 hover:text-white text-sm transition-colors">
            Çıkış
          </button>
        </div>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setTab('pending')}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
              tab === 'pending' ? 'bg-accent text-white' : 'bg-dark-card text-gray-400 hover:text-white'
            }`}
          >
            Bekleyen ({pending.length})
          </button>
          <button
            onClick={() => setTab('all')}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
              tab === 'all' ? 'bg-accent text-white' : 'bg-dark-card text-gray-400 hover:text-white'
            }`}
          >
            Tüm Kullanıcılar ({allUsers.length})
          </button>
        </div>

        {tab === 'pending' && (
          <div className="space-y-3">
            {pending.length === 0 ? (
              <p className="text-gray-500 text-center py-12">Bekleyen kullanıcı yok</p>
            ) : (
              pending.map(user => (
                <div key={user.id} className="bg-dark-card border border-dark-border rounded-xl p-5 slide-up">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-heading font-semibold text-white text-lg">{user.username}</h3>
                      <p className="text-gray-400 text-sm">{user.email}</p>
                      {user.age > 0 && <p className="text-gray-500 text-sm mt-1">Yaş: {user.age}</p>}
                      {user.bio && <p className="text-gray-400 text-sm mt-2">{user.bio}</p>}
                      {user.hobbies && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {user.hobbies.split(',').map((h, i) => (
                            <span key={i} className="px-2 py-0.5 bg-accent/10 text-accent text-xs rounded-full">
                              {h.trim()}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleAction(user.id, 'approve')}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        Onayla
                      </button>
                      <button
                        onClick={() => handleAction(user.id, 'reject')}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        Reddet
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'all' && (
          <div className="space-y-3">
            {allUsers.map(user => (
              <div key={user.id} className="bg-dark-card border border-dark-border rounded-xl p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-heading font-semibold text-white">{user.username}</h3>
                    <p className="text-gray-400 text-sm">{user.email}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    user.status === 'approved' ? 'bg-green-500/10 text-green-400' :
                    user.status === 'pending' ? 'bg-yellow-500/10 text-yellow-400' :
                    'bg-red-500/10 text-red-400'
                  }`}>
                    {user.status === 'approved' ? 'Onaylı' : user.status === 'pending' ? 'Bekliyor' : 'Reddedildi'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
