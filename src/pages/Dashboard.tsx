import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { 
  Calendar, Camera, User, ClipboardList,
  Flame, Droplets, Dumbbell, Utensils,
  CheckCircle2, Play, MessageCircle, Plus, ArrowLeft
} from 'lucide-react'

type Tab = 'today' | 'log' | 'community' | 'profile'
type CardDetailType = 'workout' | 'menu' | null

interface CardData {
  id: string
  type: 'workout' | 'menu' | 'movement' | 'prompt' | 'hydration'
  block: 'morning' | 'midday' | 'evening'
  title: string
  subtitle: string
  notes?: string
  done: boolean
  payload?: {
    exercises?: { name: string; sets: string; rpe?: number }[]
    duration?: string
    portions?: { type: string; amount: string }[]
    swapOptions?: string[]
  }
}

export default function Dashboard() {
  const { profile, signOut } = useAuth()
  const [activeTab, setActiveTab] = useState<Tab>('today')
  const [selectedCard, setSelectedCard] = useState<CardData | null>(null)
  const [cardDetailType, setCardDetailType] = useState<CardDetailType>(null)

  const weekProgress = profile?.current_week || 3
  const dayProgress = profile?.day_index || 1
  const tier = profile?.tier || 'M'
  const track = profile?.track || 'AHF_8W'
  const anchorAm = profile?.anchor_am || '06:15'
  const anchorPm = profile?.anchor_pm || '18:15'
  const nightStyle = profile?.night || 'boost'

  const todayCards: CardData[] = [
    { 
      id: '1', type: 'workout', block: 'morning', title: 'AM Lift — Push Focus', 
      subtitle: '35 min • controlled tempo', done: false,
      payload: {
        duration: '35 min',
        exercises: [
          { name: 'Incline DB Press', sets: '3x10', rpe: 7 },
          { name: 'Pushups', sets: '3xAMRAP' },
          { name: 'Triceps Rope', sets: '3x12' },
          { name: 'Shoulder Raises', sets: '3x15' },
        ]
      }
    },
    { 
      id: '2', type: 'menu', block: 'morning', title: 'Morning Meal', 
      subtitle: 'Tier M portions ready', done: true,
      payload: {
        portions: [
          { type: 'Protein', amount: '1 palm chicken' },
          { type: 'Carb', amount: '1 fist oats' },
          { type: 'Veg', amount: '1 fist berries' },
          { type: 'Fat', amount: '1 thumb almond butter' },
        ],
        swapOptions: ['Swap Protein', 'Swap Carb', 'Swap Veg']
      }
    },
    { 
      id: '3', type: 'movement', block: 'midday', title: '10-min Walk Cue', 
      subtitle: 'Right after lunch', notes: 'Light movement to aid digestion', done: false 
    },
    { 
      id: '4', type: 'menu', block: 'midday', title: 'Midday Meal — DormFuel Bowl', 
      subtitle: 'Tier M portions ready', done: false,
      payload: {
        portions: [
          { type: 'Protein', amount: '1 palm chicken' },
          { type: 'Carb', amount: '1 fist rice' },
          { type: 'Veg', amount: '2 fists greens' },
          { type: 'Fat', amount: '1 thumb sauce' },
        ],
        swapOptions: ['Swap Protein', 'Swap Carb', 'Swap Veg']
      }
    },
    { 
      id: '5', type: 'workout', block: 'evening', title: 'PM Conditioning', 
      subtitle: '20 min • moderate intensity', done: false,
      payload: {
        duration: '20 min',
        exercises: [
          { name: 'Jump Rope', sets: '3x2min' },
          { name: 'Burpees', sets: '3x10' },
          { name: 'Mountain Climbers', sets: '3x30sec' },
        ]
      }
    },
    { 
      id: '6', type: 'prompt', block: 'evening', title: 'Quick check: what made today harder?', 
      subtitle: 'Reflect on obstacles', done: false 
    },
  ]

  const completedCount = todayCards.filter(c => c.done).length
  const streak = 5

  function openCardDetail(card: CardData) {
    setSelectedCard(card)
    if (card.type === 'workout') setCardDetailType('workout')
    else if (card.type === 'menu') setCardDetailType('menu')
    else setCardDetailType(null)
  }

  function closeCardDetail() {
    setSelectedCard(null)
    setCardDetailType(null)
  }

  // Card Detail Modal
  if (selectedCard && cardDetailType) {
    return (
      <CardDetailView 
        card={selectedCard} 
        tier={tier}
        onClose={closeCardDetail} 
        onComplete={() => closeCardDetail()}
      />
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 pb-24">
      {activeTab === 'today' && (
        <>
          {/* Today Header */}
          <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 px-6 pt-12 pb-6 rounded-b-3xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-white">TODAY</h1>
                <p className="text-emerald-200 text-sm">Week {weekProgress} • Day {dayProgress + 1} • Tier {tier}</p>
              </div>
              <div className="flex items-center gap-2 bg-white/20 rounded-full px-4 py-2">
                <Flame className="w-5 h-5 text-orange-400" />
                <span className="text-white font-semibold">{streak}</span>
              </div>
            </div>
            
            {track === 'FIT_615' && (
              <p className="text-emerald-100 text-sm mb-3">AM {anchorAm} • PM {anchorPm} • Night: {nightStyle}</p>
            )}

            {/* Progress Bar */}
            <div className="bg-white/10 backdrop-blur rounded-xl p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-emerald-100 text-sm">{completedCount} / {todayCards.length} done</span>
                <span className="text-white text-sm font-medium">Streak: {streak} 🔥</span>
              </div>
              <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-white rounded-full transition-all"
                  style={{ width: `${(completedCount / todayCards.length) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Today Cards by Block */}
          <div className="px-6 py-6 space-y-6">
            {['morning', 'midday', 'evening'].map((block) => {
              const blockCards = todayCards.filter(c => c.block === block)
              if (blockCards.length === 0) return null
              return (
                <div key={block}>
                  <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wide mb-3">
                    {block === 'morning' ? '— Morning Block —' : 
                     block === 'midday' ? '— Midday Block —' : 
                     '— Evening Block —'}
                  </h3>
                  <div className="space-y-3">
                    {blockCards.map((card) => (
                      <div 
                        key={card.id}
                        onClick={() => openCardDetail(card)}
                        className={`bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50 cursor-pointer hover:border-slate-600 transition-colors ${
                          card.done ? 'opacity-60' : ''
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            card.type === 'workout' ? 'bg-orange-500' :
                            card.type === 'menu' ? 'bg-emerald-500' :
                            card.type === 'movement' ? 'bg-blue-500' :
                            card.type === 'hydration' ? 'bg-cyan-500' :
                            'bg-purple-500'
                          }`}>
                            {card.type === 'workout' && <Dumbbell className="w-5 h-5 text-white" />}
                            {card.type === 'menu' && <Utensils className="w-5 h-5 text-white" />}
                            {card.type === 'movement' && <Play className="w-5 h-5 text-white" />}
                            {card.type === 'hydration' && <Droplets className="w-5 h-5 text-white" />}
                            {card.type === 'prompt' && <MessageCircle className="w-5 h-5 text-white" />}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-slate-500 uppercase">[{card.type}]</span>
                            </div>
                            <h4 className={`font-medium ${card.done ? 'text-slate-400 line-through' : 'text-white'}`}>
                              "{card.title}"
                            </h4>
                            <p className="text-slate-400 text-sm">{card.subtitle}</p>
                            {card.notes && <p className="text-slate-500 text-xs mt-1">{card.notes}</p>}
                          </div>
                          <div className="flex flex-col gap-2">
                            {card.done ? (
                              <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                            ) : (
                              <>
                                {card.type === 'workout' && (
                                  <button className="text-xs bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-lg">Start</button>
                                )}
                                {card.type === 'menu' && (
                                  <button className="text-xs bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-lg">Log Meal</button>
                                )}
                                {card.type === 'movement' && (
                                  <button className="text-xs bg-blue-500/20 text-blue-400 px-3 py-1 rounded-lg">Start Timer</button>
                                )}
                                {card.type === 'prompt' && (
                                  <button className="text-xs bg-purple-500/20 text-purple-400 px-3 py-1 rounded-lg">Answer</button>
                                )}
                                <button className="text-xs text-slate-500">Done</button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}

      {activeTab === 'log' && <LogView />}
      {activeTab === 'community' && <CommunityView />}
      {activeTab === 'profile' && <ProfileView onSignOut={signOut} />}

      {/* Bottom Navigation - 4 Tabs */}
      <div className="fixed bottom-0 left-0 right-0 bg-slate-800/95 backdrop-blur border-t border-slate-700/50 px-6 py-4">
        <div className="flex justify-around max-w-lg mx-auto">
          {[
            { id: 'today' as Tab, icon: Calendar, label: 'Today' },
            { id: 'log' as Tab, icon: ClipboardList, label: 'Log' },
            { id: 'community' as Tab, icon: Camera, label: 'Community' },
            { id: 'profile' as Tab, icon: User, label: 'Profile' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center gap-1 ${
                activeTab === tab.id ? 'text-emerald-400' : 'text-slate-400'
              }`}
            >
              <tab.icon className="w-6 h-6" />
              <span className="text-xs">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// Card Detail View Component
function CardDetailView({ 
  card, 
  tier,
  onClose, 
  onComplete 
}: { 
  card: CardData
  tier: string
  onClose: () => void
  onComplete: () => void 
}) {
  const [note, setNote] = useState('')

  if (card.type === 'workout') {
    return (
      <div className="min-h-screen bg-slate-900">
        <div className="bg-gradient-to-br from-orange-600 to-red-700 px-6 pt-12 pb-6">
          <button onClick={onClose} className="flex items-center gap-2 text-orange-200 mb-4">
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <h1 className="text-2xl font-bold text-white">{card.title}</h1>
          <p className="text-orange-100">{card.subtitle}</p>
        </div>

        <div className="px-6 py-6 space-y-6">
          <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50">
            <h3 className="text-white font-semibold mb-4">Circuit (from payload):</h3>
            <div className="space-y-3">
              {card.payload?.exercises?.map((ex, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-slate-700/50 last:border-0">
                  <span className="text-white">{i + 1}) {ex.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-emerald-400 font-mono">{ex.sets}</span>
                    {ex.rpe && <span className="text-slate-400 text-sm">RPE {ex.rpe}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50">
            <h3 className="text-white font-semibold mb-2">Coach Notes:</h3>
            <p className="text-slate-300 italic">"Stop 2 reps before failure."</p>
          </div>

          <div>
            <label className="block text-slate-400 text-sm mb-2">(optional) Add note:</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-white placeholder-slate-500"
              placeholder="How did it feel?"
            />
          </div>

          <button
            onClick={onComplete}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-4 rounded-xl transition-colors"
          >
            Mark Complete
          </button>
        </div>
      </div>
    )
  }

  if (card.type === 'menu') {
    return (
      <div className="min-h-screen bg-slate-900">
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 px-6 pt-12 pb-6">
          <button onClick={onClose} className="flex items-center gap-2 text-emerald-200 mb-4">
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <h1 className="text-2xl font-bold text-white">{card.title}</h1>
          <p className="text-emerald-100">Tier: {tier}</p>
        </div>

        <div className="px-6 py-6 space-y-6">
          <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50">
            <h3 className="text-white font-semibold mb-4">Portions (from tiers["{tier}"]):</h3>
            <div className="space-y-3">
              {card.payload?.portions?.map((p, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-slate-700/50 last:border-0">
                  <span className="text-slate-400">- {p.type}:</span>
                  <span className="text-white">{p.amount}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50">
            <h3 className="text-white font-semibold mb-3">Swap Options:</h3>
            <div className="flex flex-wrap gap-2">
              {card.payload?.swapOptions?.map((opt, i) => (
                <button key={i} className="bg-slate-700 hover:bg-slate-600 text-slate-300 px-4 py-2 rounded-xl text-sm transition-colors">
                  [{opt}]
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={onComplete}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-4 rounded-xl transition-colors"
          >
            Log Meal
          </button>

          <button className="w-full bg-slate-700 hover:bg-slate-600 text-slate-300 font-medium py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
            <Camera className="w-5 h-5" />
            (optional) Upload Photo
          </button>
        </div>
      </div>
    )
  }

  return null
}

// Log View - Timeline of completions + daily wins
function LogView() {
  const today = new Date()
  const dateStr = today.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

  const wins = [
    { label: 'Workout AM', done: true },
    { label: 'Morning Meal', done: true },
    { label: 'Walk', done: false },
    { label: 'PM Workout', done: false },
    { label: 'Prompt', done: true },
  ]

  const timeline = [
    { time: '06:22', action: 'Workout AM', status: 'completed' },
    { time: '07:10', action: 'Morning Meal', status: 'logged' },
    { time: '12:35', action: 'Midday Meal', status: 'logged' },
    { time: '19:02', action: 'Prompt', status: 'answered' },
  ]

  return (
    <div className="px-6 py-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-indigo-600 to-purple-700 px-5 py-6 -mx-6 -mt-6 mb-6">
        <h1 className="text-2xl font-bold text-white">LOG</h1>
        <p className="text-indigo-200">{dateStr}</p>
      </div>

      {/* Daily Wins */}
      <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50">
        <h3 className="text-white font-semibold mb-4">Wins:</h3>
        <div className="flex flex-wrap gap-2">
          {wins.map((w, i) => (
            <span 
              key={i} 
              className={`px-3 py-1 rounded-lg text-sm ${
                w.done 
                  ? 'bg-emerald-500/20 text-emerald-400' 
                  : 'bg-slate-700 text-slate-400'
              }`}
            >
              {w.done ? '✅' : '⏳'} {w.label}
            </span>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50">
        <h3 className="text-white font-semibold mb-4">Timeline:</h3>
        <div className="space-y-3">
          {timeline.map((item, i) => (
            <div key={i} className="flex items-center gap-4 py-2 border-b border-slate-700/50 last:border-0">
              <span className="text-slate-500 font-mono text-sm w-14">{item.time}</span>
              <span className="text-white flex-1">{item.action}</span>
              <span className="text-emerald-400 text-sm">— {item.status}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Add Manual Log */}
      <button className="w-full bg-slate-700 hover:bg-slate-600 text-slate-300 font-medium py-4 rounded-xl transition-colors flex items-center justify-center gap-2">
        <Plus className="w-5 h-5" />
        Add Manual Log (hydration, checkin, etc.)
      </button>
    </div>
  )
}

// Profile View - User info + settings
function ProfileView({ onSignOut }: { onSignOut: () => void }) {
  const { profile } = useAuth()

  return (
    <div className="px-6 py-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-slate-700 to-slate-800 px-5 py-6 -mx-6 -mt-6 mb-6 rounded-b-3xl">
        <h1 className="text-2xl font-bold text-white">PROFILE</h1>
        <p className="text-slate-400">Manage your account & preferences</p>
      </div>

      {/* Track Info */}
      <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50">
        <h3 className="text-white font-semibold mb-4">Current Program</h3>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-slate-400">Track</span>
            <span className="text-emerald-400 font-medium">{profile?.track || 'AHF_8W'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Week</span>
            <span className="text-white">{profile?.current_week || 1} of 8</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Day</span>
            <span className="text-white">{(profile?.day_index || 0) + 1}</span>
          </div>
        </div>
      </div>

      {/* Profile Info */}
      <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50">
        <h3 className="text-white font-semibold mb-4">Your Stats</h3>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-slate-400">Age</span>
            <span className="text-white">{profile?.age || '-'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Weight</span>
            <span className="text-white">{profile?.weight_lb || '-'} lbs</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Goal</span>
            <span className="text-white capitalize">{profile?.goal || '-'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Activity</span>
            <span className="text-white capitalize">{profile?.activity || '-'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Tier</span>
            <span className="text-white">{profile?.tier || 'M'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Diet</span>
            <span className="text-white">{profile?.diet_pref || '-'}</span>
          </div>
        </div>
      </div>

      {/* 615 Settings (if applicable) */}
      {profile?.track === 'FIT_615' && (
        <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50">
          <h3 className="text-white font-semibold mb-4">6:15 Settings</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-slate-400">AM Anchor</span>
              <span className="text-white">{profile?.anchor_am || '06:15'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">PM Anchor</span>
              <span className="text-white">{profile?.anchor_pm || '18:15'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Night Style</span>
              <span className="text-white capitalize">{profile?.night || 'boost'}</span>
            </div>
          </div>
        </div>
      )}

      {/* Notifications */}
      <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50">
        <h3 className="text-white font-semibold mb-4">Notifications</h3>
        <div className="space-y-4">
          {[
            { label: 'Meal Reminders', enabled: true },
            { label: 'Workout Reminders', enabled: true },
            { label: 'Check-in Reminders', enabled: true },
            { label: 'Community Updates', enabled: false },
          ].map((setting, i) => (
            <div key={i} className="flex items-center justify-between">
              <span className="text-slate-300">{setting.label}</span>
              <div className={`w-12 h-7 rounded-full p-1 cursor-pointer transition-colors ${
                setting.enabled ? 'bg-emerald-500' : 'bg-slate-600'
              }`}>
                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  setting.enabled ? 'translate-x-5' : 'translate-x-0'
                }`} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sign Out */}
      <button
        onClick={onSignOut}
        className="w-full bg-red-500/20 hover:bg-red-500/30 text-red-400 font-medium py-4 rounded-xl transition-colors"
      >
        Sign Out
      </button>
    </div>
  )
}

function CommunityView() {
  const posts = [
    { id: 1, user: 'Sarah M.', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300', caption: 'Week 2 lunch prep!', week: 2, likes: 12 },
    { id: 2, user: 'Mike T.', image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=300', caption: 'Protein pancakes', week: 1, likes: 8 },
    { id: 3, user: 'Jessica L.', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300', caption: 'Colorful salad bowl', week: 3, likes: 15 },
    { id: 4, user: 'David K.', image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=300', caption: 'Meal prep Sunday', week: 2, likes: 20 },
    { id: 5, user: 'Emma R.', image: 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=300', caption: 'Healthy breakfast', week: 1, likes: 6 },
    { id: 6, user: 'Chris P.', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=300', caption: 'Dinner goals', week: 4, likes: 18 },
  ]

  const [filter, setFilter] = useState<'all' | number>('all')

  return (
    <div className="px-6 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-white font-bold text-xl">Food Community</h2>
        <button className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl flex items-center gap-2">
          <Camera className="w-5 h-5" />
          Post
        </button>
      </div>

      {/* Week Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-xl whitespace-nowrap ${
            filter === 'all' ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-400'
          }`}
        >
          All
        </button>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((w) => (
          <button
            key={w}
            onClick={() => setFilter(w)}
            className={`px-4 py-2 rounded-xl whitespace-nowrap ${
              filter === w ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-400'
            }`}
          >
            Week {w}
          </button>
        ))}
      </div>

      {/* Photo Grid */}
      <div className="grid grid-cols-2 gap-3">
        {posts
          .filter((p) => filter === 'all' || p.week === filter)
          .map((post) => (
            <div key={post.id} className="bg-slate-800 rounded-2xl overflow-hidden">
              <div className="aspect-square bg-slate-700">
                <img 
                  src={post.image} 
                  alt={post.caption}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3">
                <p className="text-white text-sm font-medium truncate">{post.caption}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-slate-400 text-xs">{post.user}</span>
                  <span className="text-emerald-400 text-xs">Week {post.week}</span>
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  )
}
