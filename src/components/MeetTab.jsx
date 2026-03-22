import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'

export default function MeetTab() {
  const { token } = useAuth()
  const [posts, setPosts] = useState([])
  const [content, setContent] = useState('')
  const [posting, setPosting] = useState(false)

  useEffect(() => {
    fetchPosts()
  }, [])

  async function fetchPosts() {
    const res = await fetch('/api/posts', { headers: { Authorization: `Bearer ${token}` } })
    if (res.ok) setPosts(await res.json())
  }

  async function handlePost(e) {
    e.preventDefault()
    if (!content.trim()) return
    setPosting(true)
    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ content }),
    })
    if (res.ok) {
      const post = await res.json()
      if (post && post.username) {
        setPosts(prev => [post, ...prev])
      } else {
        await fetchPosts()
      }
      setContent('')
    }
    setPosting(false)
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      <form onSubmit={handlePost} className="mb-6">
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="Kendini tanıt, bir şeyler paylaş..."
          rows={3}
          className="w-full px-4 py-3 bg-dark-card border border-dark-border rounded-xl text-white focus:outline-none focus:border-accent transition-colors resize-none mb-3"
        />
        <button
          type="submit"
          disabled={posting || !content.trim()}
          className="px-6 py-2 bg-accent hover:bg-accent-hover text-white font-medium rounded-lg transition-colors disabled:opacity-50"
        >
          {posting ? 'Paylaşılıyor...' : 'Paylaş'}
        </button>
      </form>

      <div className="space-y-4">
        {posts.filter(p => p && p.username).map(post => (
          <div key={post.id} className="bg-dark-card border border-dark-border rounded-xl p-5 slide-up">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-full bg-dark-bg border border-dark-border flex-shrink-0 overflow-hidden flex items-center justify-center">
                {post.avatar ? (
                  <img src={post.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-accent font-semibold">{post.username[0].toUpperCase()}</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-heading font-semibold text-white">{post.username}</span>
                  {post.age > 0 && <span className="text-gray-500 text-sm">{post.age} yaş</span>}
                </div>
                {post.hobbies && (
                  <div className="flex flex-wrap gap-1 mb-2">
                    {post.hobbies.split(',').map((h, i) => (
                      <span key={i} className="px-2 py-0.5 bg-accent/10 text-accent text-xs rounded-full">
                        {h.trim()}
                      </span>
                    ))}
                  </div>
                )}
                <p className="text-gray-300 whitespace-pre-wrap">{post.content}</p>
                <p className="text-gray-600 text-xs mt-2">
                  {new Date(post.created_at).toLocaleString('tr-TR')}
                </p>
              </div>
            </div>
          </div>
        ))}

        {posts.length === 0 && (
          <p className="text-gray-500 text-center py-12">Henüz bir paylaşım yok. İlk sen paylaş!</p>
        )}
      </div>
    </div>
  )
}
