import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'

const REACTIONS = ['👍', '❤️', '🎉', '😂', '🔥', '👏']

export default function AnnouncementsTab() {
  const { token } = useAuth()
  const [announcements, setAnnouncements] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', event_date: '' })
  const [posting, setPosting] = useState(false)

  useEffect(() => {
    fetchAnnouncements()
  }, [])

  async function fetchAnnouncements() {
    const res = await fetch('/api/announcements', { headers: { Authorization: `Bearer ${token}` } })
    if (res.ok) setAnnouncements(await res.json())
  }

  async function handlePost(e) {
    e.preventDefault()
    setPosting(true)
    const res = await fetch('/api/announcements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      const ann = await res.json()
      setAnnouncements(prev => [ann, ...prev])
      setForm({ title: '', description: '', event_date: '' })
      setShowForm(false)
    }
    setPosting(false)
  }

  async function handleReaction(announcementId, emoji) {
    await fetch(`/api/announcements/${announcementId}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ emoji }),
    })
    fetchAnnouncements()
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-heading text-xl font-semibold text-white">Duyurular</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-lg transition-colors"
        >
          {showForm ? 'İptal' : '+ Yeni Duyuru'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handlePost} className="bg-dark-card border border-dark-border rounded-xl p-5 mb-6 slide-up">
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Başlık"
              value={form.title}
              onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))}
              required
              className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white focus:outline-none focus:border-accent transition-colors"
            />
            <textarea
              placeholder="Açıklama"
              value={form.description}
              onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
              required
              rows={3}
              className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white focus:outline-none focus:border-accent transition-colors resize-none"
            />
            <div>
              <label className="block text-sm text-gray-400 mb-1">Etkinlik Tarihi (opsiyonel)</label>
              <input
                type="date"
                value={form.event_date}
                onChange={e => setForm(prev => ({ ...prev, event_date: e.target.value }))}
                className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white focus:outline-none focus:border-accent transition-colors"
              />
            </div>
            <button
              type="submit"
              disabled={posting}
              className="px-6 py-2 bg-accent hover:bg-accent-hover text-white font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              {posting ? 'Yayınlanıyor...' : 'Yayınla'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {announcements.map(ann => (
          <div key={ann.id} className="bg-dark-card border border-dark-border rounded-xl p-5 slide-up">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-dark-bg border border-dark-border flex-shrink-0 overflow-hidden flex items-center justify-center">
                {ann.avatar ? (
                  <img src={ann.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-accent font-semibold text-sm">{ann.username[0].toUpperCase()}</span>
                )}
              </div>
              <div>
                <span className="font-heading font-semibold text-white">{ann.username}</span>
                <p className="text-gray-600 text-xs">{new Date(ann.created_at).toLocaleString('tr-TR')}</p>
              </div>
            </div>

            <h3 className="font-heading text-lg font-semibold text-white mb-1">{ann.title}</h3>
            <p className="text-gray-300 whitespace-pre-wrap mb-3">{ann.description}</p>

            {ann.event_date && (
              <div className="mb-3 inline-flex items-center gap-1 px-3 py-1 bg-accent/10 text-accent text-sm rounded-full">
                <span>📅</span>
                <span>{new Date(ann.event_date).toLocaleDateString('tr-TR')}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-dark-border">
              {REACTIONS.map(emoji => {
                const existing = ann.likes?.find(l => l.emoji === emoji)
                return (
                  <button
                    key={emoji}
                    onClick={() => handleReaction(ann.id, emoji)}
                    className={`flex items-center gap-1 px-2 py-1 rounded-lg text-sm transition-colors ${
                      existing?.userLiked
                        ? 'bg-accent/20 border border-accent/40'
                        : 'bg-dark-bg border border-dark-border hover:border-gray-600'
                    }`}
                  >
                    <span>{emoji}</span>
                    {existing && <span className="text-gray-400 text-xs">{existing.count}</span>}
                  </button>
                )
              })}
            </div>
          </div>
        ))}

        {announcements.length === 0 && (
          <p className="text-gray-500 text-center py-12">Henüz duyuru yok</p>
        )}
      </div>
    </div>
  )
}
