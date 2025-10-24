import { useState } from 'react'

export default function Register({ onRegister, onSuccess }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const submit = async (e) => {
    e.preventDefault(); setErr('')
    try { await onRegister(name, email, password); onSuccess?.() } catch (e) {
      setErr(e.response?.data?.error || e.response?.data?.errors?.[0]?.msg || 'Registration failed')
    }
  }
  return (
    <div className="container" style={{maxWidth: 480}}>
      <h3 className="mb-3">Register</h3>
      {err && <div className="alert alert-danger">{err}</div>}
      <form onSubmit={submit}>
        <div className="mb-3"><label className="form-label">Name</label>
          <input className="form-control" value={name} onChange={e=>setName(e.target.value)} required minLength={2} /></div>
        <div className="mb-3"><label className="form-label">Email</label>
          <input className="form-control" type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></div>
        <div className="mb-3"><label className="form-label">Password</label>
          <input className="form-control" type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={6} /></div>
        <button className="btn btn-primary w-100" type="submit">Create account</button>
      </form>
    </div>
  )
}
