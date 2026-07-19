import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Scissors, Eye, EyeOff, Loader2, Mail, CheckCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [resetSent, setResetSent] = useState(false)
  const { signIn } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await signIn(email, password)
      navigate('/')
    } catch (err) {
      if (err.message?.includes('Invalid login credentials')) {
        setError('Email ou senha incorretos.')
      } else if (err.message?.includes('Email not confirmed')) {
        setError('Email ainda não confirmado. Verifique sua caixa de entrada.')
      } else {
        setError(err.message || 'Erro ao fazer login.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleResetPassword = async () => {
    if (!email) { setError('Digite seu email primeiro.'); return }
    setResetting(true)
    setError('')
    try {
      await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
      setResetSent(true)
    } catch (err) {
      setError(err.message)
    }
    setResetting(false)
  }

  if (resetSent) {
    return (
      <div className="min-h-screen bg-barber-bg flex items-center justify-center p-4">
        <div className="bg-barber-card p-8 rounded-xl border border-gray-800 shadow-xl text-center max-w-md">
          <CheckCircle size={48} className="text-green-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Email enviado!</h2>
          <p className="text-gray-400 text-sm mb-6">Verifique sua caixa de entrada e siga as instruções para redefinir sua senha.</p>
          <button onClick={() => setResetSent(false)} className="text-gold hover:underline text-sm font-bold">Voltar ao login</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-barber-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-black border-2 border-gold rounded-full flex items-center justify-center mx-auto mb-4 overflow-hidden">
            <img src="/Mineiro.png" alt="Mineiro" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-3xl font-bold text-gold tracking-wider">MINEIRO</h1>
          <p className="text-gray-400 mt-2">Barbearia • Sistema de Gestão</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-barber-card p-8 rounded-xl border border-gray-800 shadow-xl space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              required
              className="w-full px-4 py-3 bg-[#252525] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Senha
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                required
                minLength={6}
                className="w-full px-4 py-3 bg-[#252525] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <button type="button" onClick={handleResetPassword} disabled={resetting}
              className="text-sm text-gray-500 hover:text-gold transition-colors mt-1">
              {resetting ? 'Enviando...' : 'Esqueci minha senha'}
            </button>
          </div>

          {error && (
            <div className="p-3 bg-red-900/40 border border-red-800 rounded-lg text-red-300 text-sm text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-gold text-black font-bold py-3 px-4 rounded-lg hover:brightness-110 transition disabled:opacity-60 flex items-center justify-center gap-2 shadow-lg shadow-gold/20"
          >
            {submitting ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Entrando...
              </>
            ) : (
              <>
                <Scissors size={20} />
                Acessar
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
