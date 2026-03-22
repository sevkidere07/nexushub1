import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import MeetTab from '../components/MeetTab'
import AnnouncementsTab from '../components/AnnouncementsTab'
import FriendsTab from '../components/FriendsTab'
import ProfileModal from '../components/ProfileModal'

const tabs = [
  { id: 'meet', label: 'Tanış', icon: '👋' },
  { id: 'announcements', label: 'Duyurular', icon: '📢' },
  { id: 'friends', label: 'Arkadaşlar', icon: '💬' },
]

export default function MainApp() {
  const [activeTab, setActiveTab] = useState('meet')
  const [showProfile, setShowProfile] = useState(false)
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-dark-bg flex flex-col">
      {/* Header */}
      <header className="bg-dark-card border-b border-dark-border px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <h1 className="font-heading text-xl font-bold text-white">
          Nexus<span className="text-accent">Hub</span>
        </h1>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowProfile(true)}
            className="w-9 h-9 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center overflow-hidden hover:border-accent transition-colors"
          >
            {user.avatar ? (
              <img src={user.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-accent text-sm font-semibold">{user.username[0].toUpperCase()}</span>
            )}
          </button>
          <button
            onClick={logout}
            className="text-gray-500 hover:text-gray-300 text-sm transition-colors"
          >
            Çıkış
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-auto">
        <div className="fade-in">
          {activeTab === 'meet' && <MeetTab />}
          {activeTab === 'announcements' && <AnnouncementsTab />}
          {activeTab === 'friends' && <FriendsTab />}
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="bg-dark-card border-t border-dark-border px-4 py-2 flex justify-around sticky bottom-0 z-40">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center gap-1 py-1 px-4 rounded-lg transition-all duration-200 ${
              activeTab === tab.id
                ? 'text-accent'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <span className="text-lg">{tab.icon}</span>
            <span className="text-xs font-medium">{tab.label}</span>
          </button>
        ))}
      </nav>

      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
    </div>
  )
}
