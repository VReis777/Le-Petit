import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../store/AuthContext'
import { ApiError } from '../lib/api'
import PasswordInput from '../components/PasswordInput'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(form.email, form.password)
      if (user.mustChangePassword) {
        navigate('/trocar-senha')
      } else if (user.role === 'ADMIN') {
        navigate('/pedidos')
      } else {
        navigate('/')
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao entrar. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  const field =
    'w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none focus:border-blue'

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-20">
      <div className="rounded-3xl border border-ink/10 bg-white p-8 shadow-sm">
        <h1 className="font-display text-3xl font-bold text-blue-deep">Entrar</h1>
        <p className="mt-2 text-sm text-ink/60">
          Acesse sua conta para acompanhar pedidos e verificar seu carrinho salvo.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <input
            type="email"
            required
            placeholder="E-mail"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className={field}
          />
          <PasswordInput
            required
            placeholder="Senha"
            value={form.password}
            onChange={(v) => setForm({ ...form, password: v })}
            className={field}
          />
          {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-blue-deep py-3.5 font-bold text-cream transition hover:bg-blue disabled:opacity-60"
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-ink/50">
          É a primeira vez?{' '}
          <Link to="/checkout" className="text-blue underline">
            Finalize um pedido
          </Link>{' '}
          e sua conta é criada automaticamente.
        </p>
      </div>
    </div>
  )
}
