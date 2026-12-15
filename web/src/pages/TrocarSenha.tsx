import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../store/AuthContext'
import PasswordInput from '../components/PasswordInput'

export default function TrocarSenha() {
  const { user, refreshUser, logout } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ current: '', next: '', confirm: '' })
  const [error, setError] = useState('')
  const [ok, setOk] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (form.next !== form.confirm) {
      setError('As senhas não coincidem.')
      return
    }
    try {
      await api('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword: form.current, newPassword: form.next }),
      })
      setOk(true)
      setTimeout(async () => {
        await refreshUser()
        navigate(user?.role === 'ADMIN' ? '/admin' : '/')
      }, 1500)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao trocar senha.')
    }
  }

  const field =
    'w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none focus:border-blue'

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-20">
      <div className="rounded-3xl border border-gold/50 bg-white p-8 shadow-sm">
        <h1 className="font-display text-2xl font-bold text-blue-deep">Troque sua senha</h1>
        <p className="mt-2 text-sm text-ink/60">
          Por segurança, é obrigatório criar uma nova senha no primeiro acesso.
          {/* TODO: quando o e-mail da Le Petit estiver ativo, enviaremos um link de redefinição. */}
        </p>

        {ok ? (
          <p className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-800">
            ✅ Senha alterada com sucesso! Redirecionando...
          </p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <PasswordInput required placeholder="Senha atual" value={form.current}
              onChange={(v) => setForm({ ...form, current: v })} className={field} />
            <PasswordInput required minLength={6} maxLength={12} placeholder="Nova senha (6 a 12 caracteres)" value={form.next}
              onChange={(v) => setForm({ ...form, next: v })} className={field} />
            <PasswordInput required placeholder="Confirmar nova senha" value={form.confirm}
              onChange={(v) => setForm({ ...form, confirm: v })} className={field} />
            {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <button type="submit"
              className="w-full rounded-full bg-blue-deep py-3.5 font-bold text-cream hover:bg-blue">
              Salvar nova senha
            </button>
            <button type="button" onClick={logout}
              className="w-full text-center text-xs text-ink/50 hover:text-red-600">
              Não sou eu — sair
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
