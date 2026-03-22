import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '', age: '', bio: '', hobbies: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  function update(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, age: parseInt(form.age) || 0 }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error)
      } else {
        setSuccess(data.message)
        setForm({ username: '', email: '', password: '', age: '', bio: '', hobbies: '' })
      }
    } catch {
      setError('Bir hata oluştu')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4 py-8">
      <div className="fade-in w-full max-w-md">
        <Link to="/" className="block text-center mb-8">
          <h1 className="font-heading text-3xl font-bold text-white">
            Nexus<span className="text-accent">Hub</span>
          </h1>
        </Link>

        <div className="bg-dark-card rounded-2xl p-8 border border-dark-border">
          <h2 className="font-heading text-2xl font-semibold text-white mb-6">Üye Ol</h2>

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Kullanıcı Adı</label>
              <input
                type="text"
                value={form.username}
                onChange={e => update('username', e.target.value)}
                required
                className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white focus:outline-none focus:border-accent transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => update('email', e.target.value)}
                required
                className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white focus:outline-none focus:border-accent transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Şifre</label>
              <input
                type="password"
                value={form.password}
                onChange={e => update('password', e.target.value)}
                required
                minLength={6}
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
                placeholder="Kendinden bahset..."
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
              disabled={loading}
              className="w-full py-3 bg-accent hover:bg-accent-hover text-white font-semibold rounded-xl transition-all duration-200 disabled:opacity-50"
            >
              {loading ? 'Kaydediliyor...' : 'Üye Ol'}
            </button>
          </form>

          <p className="mt-6 text-center text-gray-500 text-sm">
            Zaten üye misiniz?{' '}
            <Link to="/login" className="text-accent hover:underline">
              Giriş Yap
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
