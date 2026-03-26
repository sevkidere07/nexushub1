import { Link } from 'react-router-dom'

export default function Landing() {
  return (
    <div className="min-h-screen bg-dark-bg flex flex-col items-center justify-center px-4">
      <div className="fade-in text-center">
        <div className="mb-8">
          <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-accent to-purple-500 flex items-center justify-center shadow-lg shadow-accent/20">
            <svg className="w-14 h-14 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5a17.92 17.92 0 0 1-8.716-2.247m0 0A8.966 8.966 0 0 1 3 12c0-1.97.633-3.794 1.708-5.278" />
            </svg>
          </div>
          <h1 className="font-heading text-5xl font-bold text-white mb-3">
            Nexus<span className="text-accent">Hub</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-md mx-auto">
            Özel topluluğunuza katılın, yeni insanlarla tanışın ve bağlantılar kurun.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/register"
            className="px-8 py-3 bg-accent hover:bg-accent-hover text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-accent/20 hover:shadow-accent/40"
          >
            Üye Ol
          </Link>
          <Link
            to="/login"
            className="px-8 py-3 bg-dark-card hover:bg-dark-hover text-white font-semibold rounded-xl border border-dark-border transition-all duration-200"
          >
            Giriş Yap
          </Link>
        </div>

        <Link to="/admin" className="mt-8 inline-block text-gray-400 text-sm hover:text-accent transition-colors border border-dark-border px-6 py-2 rounded-lg">
          Admin Girişi
        </Link>
      </div>
    </div>
  )
}
