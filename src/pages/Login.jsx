import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../hooks/useToast'
import { O, ODIM, Input, Btn, Field, EyeIcon, EyeOffIcon, ShieldIcon } from '../components/UI'

const BORDER = '#2a2927'

// Demo hint cards
const DEMO_ACCOUNTS = [
  { role: 'Admin',  email: 'admin@techclub.io',  password: 'admin123',  color: O },
  { role: 'Lead',   email: 'sarah@techclub.io',   password: 'lead123',   color: '#3b82f6' },
  { role: 'Member', email: 'maria@techclub.io',   password: 'member123', color: '#a855f7' },
]

export default function Login() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw]     = useState(false)
  const [loading, setLoading]   = useState(false)
  const [errors, setErrors]     = useState({})

  const { login }  = useAuth()
  const { toast }  = useToast()
  const nav        = useNavigate()

  const validate = () => {
    const e = {}
    if (!email.trim())    e.email    = 'Email is required.'
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email.'
    if (!password.trim()) e.password = 'Password is required.'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      await login(email.trim(), password)
      toast('Welcome back!', 'success')
      nav('/dashboard')
    } catch (err) {
      toast(err.message, 'error')
      setErrors({ password: err.message })
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (acc) => { setEmail(acc.email); setPassword(acc.password); setErrors({}) }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6" style={{ background: '#111110' }}>
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: ODIM, border: `1px solid ${O}` }}>
            <ShieldIcon />
          </div>
          <h1 className="text-3xl font-bold mb-1" style={{ fontFamily: 'Syne', color: '#f0ede8' }}>TechClub</h1>
          <p className="text-sm" style={{ color: '#6a6460' }}>Admin Team Management System</p>
        </div>

        {/* Card */}
        <form onSubmit={handleSubmit} className="rounded-2xl p-7" style={{ background: '#1a1918', border: `1px solid ${BORDER}` }}>
          <h2 className="text-xl font-bold mb-1" style={{ fontFamily: 'Syne' }}>Welcome Back</h2>
          <p className="text-sm mb-6" style={{ color: '#6a6460' }}>Sign in to your account to continue.</p>

          <Field label="Email Address" error={errors.email}>
            <Input
              type="email"
              placeholder="you@techclub.io"
              value={email}
              onChange={e => { setEmail(e.target.value); setErrors(p => ({ ...p, email: '' })) }}
              error={errors.email}
            />
          </Field>

          <Field label="Password" error={errors.password}>
            <div className="relative">
              <Input
                type={showPw ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: '' })) }}
                error={errors.password}
                style={{ paddingRight: '2.5rem' }}
              />
              <button type="button" onClick={() => setShowPw(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6a6460' }}>
                {showPw ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
          </Field>

          <Btn type="submit" disabled={loading} className="w-full py-3 mt-2">
            {loading ? 'Signing in…' : 'Sign In →'}
          </Btn>
        </form>

        {/* Demo accounts */}
        <div className="mt-5">
          <p className="text-xs text-center mb-3" style={{ color: '#4a4846' }}>— Demo accounts (click to fill) —</p>
          <div className="grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map(acc => (
              <button key={acc.role} onClick={() => fillDemo(acc)}
                className="p-2.5 rounded-xl text-left transition-all hover:scale-[1.02]"
                style={{ background: '#1a1918', border: `1px solid ${BORDER}`, cursor: 'pointer' }}>
                <div className="text-xs font-bold mb-0.5" style={{ color: acc.color }}>{acc.role}</div>
                <div className="text-xs truncate" style={{ color: '#6a6460' }}>{acc.email}</div>
                <div className="text-xs" style={{ color: '#4a4846' }}>{acc.password}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
