import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { ChevronLeft, Send } from 'lucide-react'

interface CheckInProps {
  onBack: () => void
  onComplete: () => void
}

export default function CheckIn({ onBack, onComplete }: CheckInProps) {
  const { profile } = useAuth()
  const [energy, setEnergy] = useState(3)
  const [sleep, setSleep] = useState(3)
  const [digestion, setDigestion] = useState(3)
  const [consistency, setConsistency] = useState(3)
  const [weight, setWeight] = useState('')
  const [obstacle, setObstacle] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  const dayNumber = ((profile?.current_week || 1) - 1) * 7 + (profile?.day_index || 0) + 1

  async function handleSubmit() {
    setLoading(true)
    // In real app, save to Supabase
    await new Promise(resolve => setTimeout(resolve, 1000))
    setLoading(false)
    onComplete()
  }

  function RatingSlider({ 
    label, 
    value, 
    onChange, 
    emoji 
  }: { 
    label: string
    value: number
    onChange: (v: number) => void
    emoji: string
  }) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-white font-medium">{label}</span>
          <span className="text-2xl">{emoji}</span>
        </div>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => onChange(v)}
              className={`flex-1 py-3 rounded-xl font-semibold transition-colors ${
                value === v
                  ? 'bg-emerald-500 text-white'
                  : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
        <div className="flex justify-between text-xs text-slate-500">
          <span>Poor</span>
          <span>Excellent</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <div className="bg-gradient-to-br from-purple-600 to-indigo-700 px-6 pt-12 pb-8 rounded-b-3xl">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-purple-200 hover:text-white mb-4"
        >
          <ChevronLeft className="w-5 h-5" />
          Back
        </button>
        <h1 className="text-2xl font-bold text-white">Day {dayNumber} Check-in</h1>
        <p className="text-purple-200 mt-1">How are you feeling today?</p>
      </div>

      <div className="px-6 py-6 space-y-6">
        {/* Rating Questions */}
        <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50 space-y-6">
          <RatingSlider
            label="Energy Level"
            value={energy}
            onChange={setEnergy}
            emoji="⚡"
          />
          <RatingSlider
            label="Sleep Quality"
            value={sleep}
            onChange={setSleep}
            emoji="😴"
          />
          <RatingSlider
            label="Digestion"
            value={digestion}
            onChange={setDigestion}
            emoji="🍽️"
          />
          <RatingSlider
            label="Program Consistency"
            value={consistency}
            onChange={setConsistency}
            emoji="✅"
          />
        </div>

        {/* Weight (Optional) */}
        <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50">
          <label className="block text-white font-medium mb-3">
            Current Weight (optional)
          </label>
          <div className="relative">
            <input
              type="number"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full bg-slate-700/50 border border-slate-600 rounded-xl py-3 px-4 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Enter weight"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">lbs</span>
          </div>
        </div>

        {/* Obstacles */}
        <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50">
          <label className="block text-white font-medium mb-3">
            Any obstacles this week?
          </label>
          <textarea
            value={obstacle}
            onChange={(e) => setObstacle(e.target.value)}
            className="w-full bg-slate-700/50 border border-slate-600 rounded-xl py-3 px-4 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
            rows={3}
            placeholder="Describe any challenges you faced..."
          />
        </div>

        {/* Notes */}
        <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50">
          <label className="block text-white font-medium mb-3">
            Additional Notes
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full bg-slate-700/50 border border-slate-600 rounded-xl py-3 px-4 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
            rows={3}
            placeholder="Anything else you'd like to share..."
          />
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-purple-500 hover:bg-purple-600 disabled:bg-purple-500/50 text-white font-semibold py-4 rounded-xl transition-colors flex items-center justify-center gap-2"
        >
          {loading ? 'Submitting...' : (
            <>
              Submit Check-in
              <Send className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </div>
  )
}
