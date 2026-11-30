import { isAxiosError } from 'axios'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { joinApi } from '../../api/auth/Auth'
import type { JoinRequestDto } from '../../types/auth/Auth'
import './AuthPage.css'

const fields: Array<{
  name: keyof JoinRequestDto
  label: string
  autoComplete: string
  type?: string
  required?: boolean
}> = [
  { name: 'email', label: '이메일', type: 'email', autoComplete: 'email', required: true },
  { name: 'passwd', label: '비밀번호', type: 'password', autoComplete: 'new-password', required: true },
  { name: 'memberName', label: '이름', autoComplete: 'name', required: true },
  { name: 'nickName', label: '닉네임', autoComplete: 'nickname', required: true },
  { name: 'phone', label: '전화번호', type: 'tel', autoComplete: 'tel', required: true },
  { name: 'zipCode', label: '우편번호', autoComplete: 'postal-code' },
  { name: 'address', label: '주소', autoComplete: 'address-line1' },
  { name: 'addressDetail', label: '상세 주소', autoComplete: 'address-line2' },
]

export default function JoinPage() {
  const [pending, setPending] = useState(false)
  const [joined, setJoined] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const form = new FormData(event.currentTarget)
    const read = (name: keyof JoinRequestDto) => String(form.get(name) ?? '')
    const request = {
      email: read('email').trim(),
      passwd: read('passwd'),
      memberName: read('memberName').trim(),
      nickName: read('nickName').trim(),
      phone: read('phone').trim(),
      zipCode: read('zipCode').trim(),
      address: read('address').trim(),
      addressDetail: read('addressDetail').trim(),
    }

    if (fields.some(({ name, required }) => required && !request[name].trim())) {
      setError('필수 항목을 입력해 주세요.')
      return
    }

    setError('')
    setPending(true)
    try {
      const data = await joinApi(request)
      if (data.result === 'Y') {
        setJoined(true)
      } else {
        setError(data.msg || '회원가입에 실패했어요.')
      }
    } catch (error) {
      const body = isAxiosError<{ message?: string; msg?: string }>(error)
        ? error.response?.data
        : undefined
      setError(body?.message || body?.msg || '회원가입에 실패했어요. 잠시 후 다시 시도해 주세요.')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="auth-page">
      <header className="auth-header"><Link to="/">AI Commerce</Link></header>
      <main className="auth-main">
        <section className="auth-panel" aria-labelledby="join-title">
          <h1 id="join-title">{joined ? '회원가입 완료' : '회원가입'}</h1>
          {joined ? (
            <p role="status">가입한 이메일과 비밀번호로 로그인할 수 있어요.</p>
          ) : (
            <form onSubmit={handleSubmit} aria-busy={pending}>
              {fields.map(({ name, label, type = 'text', autoComplete, required }) => (
                <div className="auth-field" key={name}>
                  <label htmlFor={`join-${name}`}>{label}{!required && ' (선택)'}</label>
                  <input id={`join-${name}`} name={name} type={type} autoComplete={autoComplete} required={required} />
                </div>
              ))}
              {error && <p className="auth-error" role="alert">{error}</p>}
              <button className="auth-submit" type="submit" disabled={pending}>
                {pending ? '가입 중…' : '가입하기'}
              </button>
            </form>
          )}
          <div className="auth-footer"><Link to="/auth">로그인으로 이동</Link></div>
        </section>
      </main>
    </div>
  )
}
