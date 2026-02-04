import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { ChevronRight, ChevronLeft, Target, Activity, Utensils, Check, Zap, Clock } from 'lucide-react'
import type { GoalType, ActivityLevel, PortionTier, TrackId, NightStyle } from '../lib/supabase'

interface OnboardingProps {
  onComplete: () => void
  onSkip?: () => void
}

const TRACKS: { value: TrackId; label: string; description: string }[] = [
  { value: 'AHF_8W', label: 'AHF 8-Week', description: 'Complete 8-week transformation program with weekly nutrition concepts' },
  { value: 'FIT_615', label: '6:15 Program', description: 'Time-anchored daily routine with AM/PM structure' },
]

const GOALS: { value: GoalType; label: string; description: string }[] = [
  { value: 'lose', label: 'Lose Weight', description: 'Shed excess body fat while maintaining muscle' },
  { value: 'maintain', label: 'Maintain', description: 'Keep your current physique and stay healthy' },
  { value: 'build', label: 'Build Muscle', description: 'Gain lean muscle mass and strength' },
  { value: 'reset8', label: '8-Week Reset', description: 'Complete metabolic and habit reset program' },
]

const ACTIVITY_LEVELS: { value: ActivityLevel; label: string; description: string }[] = [
  { value: 'dorm', label: 'Sedentary', description: 'Desk job, minimal exercise' },
  { value: 'active', label: 'Active', description: 'Regular exercise 3-5 days/week' },
  { value: 'varsity', label: 'Very Active', description: 'Intense training 6+ days/week' },
]

const NIGHT_STYLES: { value: NightStyle; label: string; description: string }[] = [
  { value: 'build', label: 'Build', description: 'Focus on muscle recovery and growth' },
  { value: 'boost', label: 'Boost', description: 'Balanced energy and recovery' },
  { value: 'ease', label: 'Ease', description: 'Gentle wind-down for better sleep' },
]

const DIET_PREFS = ['Omnivore', 'Pescatarian', 'Vegetarian', 'Vegan']

const ALLERGIES = ['Dairy', 'Gluten', 'Nuts', 'Eggs', 'Soy', 'Fish', 'Shellfish']

export default function Onboarding({ onComplete, onSkip }: OnboardingProps) {
  const { updateProfile } = useAuth()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  
  // Track selection
  const [track, setTrack] = useState<TrackId | null>(null)
  
  // Basic info
  const [age, setAge] = useState('')
  const [weight, setWeight] = useState('')
  const [goal, setGoal] = useState<GoalType | null>(null)
  const [activity, setActivity] = useState<ActivityLevel | null>(null)
  const [dietPref, setDietPref] = useState('')
  const [allergies, setAllergies] = useState<string[]>([])
  const [tier, setTier] = useState<PortionTier>('M')
  
  // 615-specific settings
  const [anchorAm, setAnchorAm] = useState('06:15')
  const [anchorPm, setAnchorPm] = useState('18:15')
  const [nightStyle, setNightStyle] = useState<NightStyle>('boost')

  const steps = [
    { title: 'Choose Track', icon: Zap },
    { title: 'Your Stats', icon: Activity },
    { title: 'Your Goal', icon: Target },
    { title: 'Activity Level', icon: Activity },
    { title: 'Diet Preferences', icon: Utensils },
    { title: 'Plan Setup', icon: Clock },
  ]

  function toggleAllergy(allergy: string) {
    setAllergies(prev => 
      prev.includes(allergy) 
        ? prev.filter(a => a !== allergy)
        : [...prev, allergy]
    )
  }

  async function handleComplete() {
    setLoading(true)
    await updateProfile({
      track: track || 'AHF_8W',
      age: parseInt(age) || null,
      weight_lb: parseFloat(weight) || null,
      goal,
      activity,
      diet_pref: dietPref || null,
      allergies: allergies.map(a => a.toLowerCase()),
      tier,
      anchor_am: anchorAm,
      anchor_pm: anchorPm,
      night: nightStyle,
    })
    setLoading(false)
    onComplete()
  }

  function canProceed() {
    switch (step) {
      case 0: return track !== null
      case 1: return age && weight
      case 2: return goal !== null
      case 3: return activity !== null
      case 4: return true
      case 5: return true
      default: return false
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-slate-900 to-slate-900 p-4">
      <div className="max-w-lg mx-auto pt-8">
        {/* Skip Button */}
        {onSkip && (
          <div className="flex justify-end mb-4">
            <button
              onClick={onSkip}
              className="text-slate-400 hover:text-white text-sm font-medium transition-colors"
            >
              Skip to Dashboard →
            </button>
          </div>
        )}

        {/* Progress */}
        <div className="flex items-center justify-between mb-8">
          {steps.map((s, i) => (
            <div key={i} className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                i < step ? 'bg-emerald-500' : i === step ? 'bg-emerald-500' : 'bg-slate-700'
              }`}>
                {i < step ? (
                  <Check className="w-5 h-5 text-white" />
                ) : (
                  <s.icon className="w-5 h-5 text-white" />
                )}
              </div>
              {i < steps.length - 1 && (
                <div className={`w-8 h-1 ${i < step ? 'bg-emerald-500' : 'bg-slate-700'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-slate-700/50">
          {/* Step 0: Track Selection */}
          {step === 0 && (
            <div className="space-y-4">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-white">Choose Your Track</h2>
                <p className="text-slate-400 mt-2">Select the program that fits your lifestyle</p>
              </div>

              {TRACKS.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setTrack(t.value)}
                  className={`w-full p-4 rounded-xl text-left transition-colors ${
                    track === t.value
                      ? 'bg-emerald-500/20 border-2 border-emerald-500'
                      : 'bg-slate-700/50 border-2 border-transparent hover:border-slate-600'
                  }`}
                >
                  <div className="font-semibold text-white">{t.label}</div>
                  <div className="text-sm text-slate-400 mt-1">{t.description}</div>
                </button>
              ))}
            </div>
          )}

          {/* Step 1: Stats */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-white">Let's get to know you</h2>
                <p className="text-slate-400 mt-2">This helps us personalize your program</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Age</label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full bg-slate-700/50 border border-slate-600 rounded-xl py-3 px-4 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Enter your age"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Current Weight (lbs)</label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full bg-slate-700/50 border border-slate-600 rounded-xl py-3 px-4 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Enter your weight"
                />
              </div>
            </div>
          )}

          {/* Step 2: Goal */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-white">What's your goal?</h2>
                <p className="text-slate-400 mt-2">We'll tailor your program accordingly</p>
              </div>

              {GOALS.map((g) => (
                <button
                  key={g.value}
                  type="button"
                  onClick={() => setGoal(g.value)}
                  className={`w-full p-4 rounded-xl text-left transition-colors ${
                    goal === g.value
                      ? 'bg-emerald-500/20 border-2 border-emerald-500'
                      : 'bg-slate-700/50 border-2 border-transparent hover:border-slate-600'
                  }`}
                >
                  <div className="font-semibold text-white">{g.label}</div>
                  <div className="text-sm text-slate-400 mt-1">{g.description}</div>
                </button>
              ))}
            </div>
          )}

          {/* Step 3: Activity */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-white">Activity Level</h2>
                <p className="text-slate-400 mt-2">How active are you currently?</p>
              </div>

              {ACTIVITY_LEVELS.map((a) => (
                <button
                  key={a.value}
                  type="button"
                  onClick={() => setActivity(a.value)}
                  className={`w-full p-4 rounded-xl text-left transition-colors ${
                    activity === a.value
                      ? 'bg-emerald-500/20 border-2 border-emerald-500'
                      : 'bg-slate-700/50 border-2 border-transparent hover:border-slate-600'
                  }`}
                >
                  <div className="font-semibold text-white">{a.label}</div>
                  <div className="text-sm text-slate-400 mt-1">{a.description}</div>
                </button>
              ))}
            </div>
          )}

          {/* Step 4: Diet & Allergies */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-white">Diet Preferences</h2>
                <p className="text-slate-400 mt-2">Select your dietary style and any allergies</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">Diet Style</label>
                <div className="grid grid-cols-2 gap-3">
                  {DIET_PREFS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDietPref(d)}
                      className={`p-3 rounded-xl font-medium transition-colors ${
                        dietPref === d
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">Allergies (optional)</label>
                <div className="grid grid-cols-2 gap-2">
                  {ALLERGIES.map((a) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => toggleAllergy(a)}
                      className={`p-3 rounded-xl font-medium transition-colors flex items-center justify-between text-sm ${
                        allergies.includes(a)
                          ? 'bg-red-500/20 border-2 border-red-500 text-red-400'
                          : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700 border-2 border-transparent'
                      }`}
                    >
                      {a}
                      {allergies.includes(a) && <Check className="w-4 h-4" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Plan Setup */}
          {step === 5 && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-white">Your Plan Setup</h2>
                <p className="text-slate-400 mt-2">Final settings for your program</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">Portion Tier</label>
                <div className="grid grid-cols-3 gap-3">
                  {(['S', 'M', 'L'] as PortionTier[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTier(t)}
                      className={`py-3 rounded-xl font-medium transition-colors ${
                        tier === t
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {t === 'S' ? 'Small' : t === 'M' ? 'Medium' : 'Large'}
                    </button>
                  ))}
                </div>
              </div>

              {track === 'FIT_615' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">AM Anchor Time</label>
                    <input
                      type="time"
                      value={anchorAm}
                      onChange={(e) => setAnchorAm(e.target.value)}
                      className="w-full bg-slate-700/50 border border-slate-600 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">PM Anchor Time</label>
                    <input
                      type="time"
                      value={anchorPm}
                      onChange={(e) => setAnchorPm(e.target.value)}
                      className="w-full bg-slate-700/50 border border-slate-600 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-3">Night Style</label>
                    <div className="space-y-2">
                      {NIGHT_STYLES.map((n) => (
                        <button
                          key={n.value}
                          type="button"
                          onClick={() => setNightStyle(n.value)}
                          className={`w-full p-3 rounded-xl text-left transition-colors ${
                            nightStyle === n.value
                              ? 'bg-emerald-500/20 border-2 border-emerald-500'
                              : 'bg-slate-700/50 border-2 border-transparent hover:border-slate-600'
                          }`}
                        >
                          <div className="font-medium text-white">{n.label}</div>
                          <div className="text-xs text-slate-400">{n.description}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
                Back
              </button>
            ) : (
              <div />
            )}

            {step < steps.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                disabled={!canProceed()}
                className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-700 disabled:text-slate-500 text-white font-semibold py-3 px-6 rounded-xl transition-colors"
              >
                Continue
                <ChevronRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleComplete}
                disabled={loading}
                className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-500/50 text-white font-semibold py-3 px-6 rounded-xl transition-colors"
              >
                {loading ? 'Saving...' : 'Start Program'}
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
