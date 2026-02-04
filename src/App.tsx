import { useState } from 'react'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import './index.css'

type AuthView = 'login' | 'signup' | 'onboarding'
type DemoView = 'login' | 'onboarding' | 'dashboard'

function AppContent() {
  const { user, profile, loading } = useAuth()
  const [authView, setAuthView] = useState<AuthView>('login')
  const [showOnboarding, setShowOnboarding] = useState(false)
  
  // Demo mode - bypass authentication
  const [demoMode, setDemoMode] = useState(false)
  const [demoView, setDemoView] = useState<DemoView>('login')

  // Demo mode routing
  if (demoMode) {
    if (demoView === 'onboarding') {
      return <Onboarding onComplete={() => setDemoView('dashboard')} onSkip={() => setDemoView('dashboard')} />
    }
    if (demoView === 'dashboard') {
      return <Dashboard />
    }
  }

  if (loading && !demoMode) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    )
  }

  // Not logged in
  if (!user) {
    if (authView === 'signup') {
      return (
        <Signup
          onSwitchToLogin={() => setAuthView('login')}
          onSignupComplete={() => setShowOnboarding(true)}
        />
      )
    }
    return (
      <Login 
        onSwitchToSignup={() => setAuthView('signup')} 
        onDemoMode={() => {
          setDemoMode(true)
          setDemoView('onboarding')
        }}
      />
    )
  }

  // Logged in but needs onboarding (no profile data yet or explicitly showing onboarding)
  if (showOnboarding || !profile?.goal) {
    return <Onboarding onComplete={() => setShowOnboarding(false)} />
  }

  // Fully authenticated and onboarded
  return <Dashboard />
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
