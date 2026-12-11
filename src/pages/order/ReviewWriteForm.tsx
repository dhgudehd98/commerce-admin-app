import { isAxiosError } from 'axios'
import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { CustomerOrderDetail } from '../../api/order/orderDetail'
import { createReview, type FitEvaluation, type FitPreference } from '../../api/review/reviewWrite'
import './ReviewWriteForm.css'

const fitChoices: { value: FitEvaluation; label: string }[] = [
  { value: 'SMALL', label: '작아요' },
  { value: 'TRUE_TO_SIZE', label: '정사이즈예요' },
  { value: 'LARGE', label: '커요' },
]

export default function ReviewWriteForm({ order }: { order: CustomerOrderDetail }) {
  const [content, setContent] = useState('')
  const [pending, setPending] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const submitting = useRef(false)
  const { product } = order
  const detailUrl = `/order/${encodeURIComponent(order.orderNumber)}`

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || !order.reviewWriteAvailable || product.orderItemId == null) return
    const form = new FormData(event.currentTarget)
    const rating = Number(form.get('rating'))
    const fitEvaluation = form.get('fitEvaluation') as FitEvaluation | null
    const reviewContent = content.trim()
    if (rating < 1 || rating > 5 || !fitEvaluation || !reviewContent) {
      setError('별점, 착용감, 리뷰 내용을 입력해 주세요.')
      return
    }

    const height = form.get('heightCm')
    const weight = form.get('weightKg')
    submitting.current = true
    setPending(true)
    setError('')
    try {
      await createReview(product.orderItemId, {
        rating, content: reviewContent, fitEvaluation,
        heightCm: height ? Number(height) : null,
        weightKg: weight ? Number(weight) : null,
        fitPreference: (form.get('fitPreference') || null) as FitPreference | null,
      })
      setSaved(true)
    } catch (cause) {
      const message = isAxiosError<{ message?: string }>(cause) ? cause.response?.data?.message : undefined
      setError(message || (cause instanceof Error && !isAxiosError(cause) ? cause.message : '리뷰를 등록하지 못했어요. 다시 시도해 주세요.'))
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  if (saved) return <div className="review-form-message">
    <p role="status">리뷰가 등록됐어요.</p>
    <Link to={detailUrl}>주문 상세로 돌아가기</Link>
  </div>

  if (!order.reviewWriteAvailable || product.orderItemId == null) return <div className="review-form-message">
    <p>배송 완료 후 아직 리뷰를 작성하지 않은 주문 상품만 등록할 수 있어요.</p>
    <Link to={detailUrl}>주문 상세로 돌아가기</Link>
  </div>

  return (
    <form className="review-write-form" onSubmit={submit}>
      <div className="review-write-product">
        {product.imageUrl && <img src={product.imageUrl} alt="" />}
        <div><strong>{product.productName}</strong><p>구매 사이즈 {product.size ?? '—'}</p></div>
      </div>
      <fieldset disabled={pending}>
        <legend>별점</legend>
        <div className="review-write-choices">
          {[1, 2, 3, 4, 5].map((rating) => (
            <label key={rating}><input type="radio" name="rating" value={rating} required /> {rating}점</label>
          ))}
        </div>
      </fieldset>
      <fieldset disabled={pending}>
        <legend>착용감</legend>
        <div className="review-write-choices">
          {fitChoices.map(({ value, label }) => (
            <label key={value}><input type="radio" name="fitEvaluation" value={value} required /> {label}</label>
          ))}
        </div>
      </fieldset>
      <label className="review-write-field">
        리뷰 내용
        <textarea name="content" rows={5} maxLength={2000} value={content}
          onChange={(event) => setContent(event.target.value)} required disabled={pending} />
        <small>{content.length} / 2,000자</small>
      </label>
      <fieldset disabled={pending}>
        <legend>사이즈 참고 정보 <small>(선택)</small></legend>
        <p>키와 몸무게, 선호 핏을 입력하면 다른 고객의 사이즈 선택에 도움이 돼요.</p>
        <div className="review-write-measurements">
          <label className="review-write-field">키 (cm)<input name="heightCm" type="number" min={1} max={2147483647} step={1} /></label>
          <label className="review-write-field">몸무게 (kg)<input name="weightKg" type="number" min={1} max={2147483647} step={1} /></label>
          <label className="review-write-field">선호 핏
            <select name="fitPreference" defaultValue="">
              <option value="">선택 안 함</option>
              <option value="REGULAR">레귤러핏</option>
              <option value="RELAXED">여유 있는 핏</option>
              <option value="OVERSIZED">오버핏</option>
            </select>
          </label>
        </div>
      </fieldset>
      {error && <p className="review-write-error" role="alert">{error}</p>}
      <div className="review-write-actions">
        <Link to={detailUrl}>취소</Link>
        <button type="submit" disabled={pending}>{pending ? '등록 중…' : '리뷰 등록'}</button>
      </div>
    </form>
  )
}
