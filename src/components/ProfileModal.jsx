import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function ProfileModal({ onClose }) {
  const { user, token, updateUser } = useAuth()
  const [form, setForm] = useState({
    username: user.username,
    age: user.age || '',
    bio: user.bio || '',
    hobbies: user.hobbies || '',
    avatar: user.avatar || '',
  })
  const [saving, setSaving] = useState(false)

  function update(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  function handleImageUpload(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onloadend = () => update('avatar', reader.result)
    reader.readAsDataURL(file)
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/users/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...form, age: parseInt(form.age) || 0 }),
      })
      const data = await res.json()
      updateUser(data)
      onClose()
    } catch {
      // ignore
    }
    setSaving(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="bg-dark-card border border-dark-border rounded-2xl p-6 w-full max-w-md slide-up max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-semibold text-white">Profil Düzenle</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-xl">&times;</button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex flex-col items-center mb-4">
            <div className="w-24 h-24 rounded-full bg-dark-bg border-2 border-dark-border overflow-hidden mb-3">
              {form.avatar ? (
                <img src={form.avatar} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-accent text-2xl font-bold">
                  {form.username[0]?.toUpperCase()}
                </div>
              )}
            </div>
            <label className="cursor-pointer text-sm text-accent hover:underline">
              Fotoğraf Değiştir
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Kullanıcı Adı</label>
            <input
              type="text"
              value={form.username}
              onChange={e => update('username', e.target.value)}
              className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white focus:outline-none focus:border-accent transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Yaş</label>
            <input
              type="number"
              value={form.age}
              onChange={e => update('age', e.target.value)}
              className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white focus:outline-none focus:border-accent transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Hakkında</label>
            <textarea
              value={form.bio}
              onChange={e => update('bio', e.target.value)}
              rows={3}
              className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white focus:outline-none focus:border-accent transition-colors resize-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Hobiler</label>
            <input
              type="text"
              value={form.hobbies}
              onChange={e => update('hobbies', e.target.value)}
              className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white focus:outline-none focus:border-accent transition-colors"
              placeholder="Müzik, Spor, Kodlama..."
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 bg-accent hover:bg-accent-hover text-white font-semibold rounded-xl transition-all duration-200 disabled:opacity-50"
          >
            {saving ? 'Kaydediliyor...' : 'Kaydet'}
          </button>
        </form>
      </div>
    </div>
  )
}
