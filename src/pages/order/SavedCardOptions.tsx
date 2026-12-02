import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { OrderSheetData } from '../../api/order/orderSheet'
import { completeCardRegistration, fetchDefaultSavedCard, fetchSavedCards, type SavedCard } from '../../api/order/savedCards'
import { hasTossBillingKey, requestCardRegistration } from '../../api/order/tossPayment'
import './SavedCardOptions.css'

function CardList({ selected, onSelect }: { selected: number | undefined; onSelect: (card: SavedCard) => void }) {
  const [cards, setCards] = useState<SavedCard[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetchSavedCards(controller.signal).then((result) => {
      if (!controller.signal.aborted) setCards(result)
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [attempt])

  if (failed) return (
    <>
      <p role="alert">카드 목록을 불러오지 못했어요.</p>
      <button type="button" onClick={() => {
        setFailed(false)
        setAttempt((value) => value + 1)
      }}>다시 시도</button>
    </>
  )
  if (!cards) return <p role="status">카드 목록을 불러오는 중이에요.</p>
  if (!cards.length) return <p>등록된 카드가 없어요.</p>

  return (
    <ul className="saved-card-list" aria-label="저장 카드">
      {cards.map((card) => (
        <li key={card.cardId}>
          <button className="saved-card-list-item" type="button" aria-pressed={selected === card.cardId} onClick={() => onSelect(card)}>
            <span className="saved-card-badge" aria-hidden="true">{card.cardName.slice(0, 2)}</span>
            <span className="saved-card-info">
              <strong>{card.cardName}</strong>
              <span>{card.maskedCardNumber}</span>
            </span>
            {selected === card.cardId && <span className="saved-card-selected">선택됨</span>}
          </button>
        </li>
      ))}
    </ul>
  )
}

export default function SavedCardOptions({ sheet, onSelectCard }: {
  sheet: OrderSheetData
  onSelectCard: (cardId: number | null) => void
}) {
  const [params, setParams] = useSearchParams()
  const [card, setCard] = useState<SavedCard | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState('')
  const [registrationError, setRegistrationError] = useState('')
  const [manageOpen, setManageOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const [callback] = useState(() => ({
    status: params.get('cardRegistration'),
    customerKey: params.get('customerKey') ?? '',
    authKey: params.get('authKey') ?? '',
  }))
  const registration = useRef<Promise<void> | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function loadCard() {
      if (callback.status && !registration.current) {
        registration.current = callback.status === 'success'
          ? completeCardRegistration(sheet, callback.customerKey, callback.authKey).then(() => {
            setNotice('카드 등록을 완료했어요.')
          }).catch(() => {
            setRegistrationError('카드 등록을 확인하지 못했어요. 등록된 카드 목록을 확인해 주세요.')
          })
          : Promise.resolve().then(() => {
            setRegistrationError('카드 등록이 완료되지 않았어요.')
          })

        setParams({ optionId: String(sheet.orderSheetProductDto.optionId) }, { replace: true })
      }

      await registration.current
      if (signal.aborted) return
      const result = await fetchDefaultSavedCard(signal)
      if (!signal.aborted) {
        setCard(result)
        onSelectCard(result?.cardId ?? null)
        setLoaded(true)
      }
    }

    void loadCard().catch(() => {
      if (!signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [sheet, callback, setParams, attempt, onSelectCard])

  useEffect(() => {
    if (manageOpen && !dialog.current?.open) dialog.current?.showModal()
  }, [manageOpen])

  async function registerCard() {
    if (pending) return
    setPending(true)
    setNotice('')
    setRegistrationError('')
    try {
      await requestCardRegistration(sheet)
    } catch {
      setRegistrationError('토스 카드 등록창을 열지 못했어요. 다시 시도해 주세요.')
    } finally {
      setPending(false)
    }
  }

  const canRegister = hasTossBillingKey && !!sheet.customerKey
  const addCard = (
    <button className="saved-card-add" type="button" disabled={!canRegister || pending} onClick={registerCard}>
      {pending ? '카드 등록창을 여는 중…' : '+ 새 카드 추가하기'}
    </button>
  )

  return (
    <div className="order-card-picker">
      {failed ? (
        <>
          <p role="alert">기본 카드를 불러오지 못했어요.</p>
          <button type="button" onClick={() => {
            setFailed(false)
            setAttempt((value) => value + 1)
          }}>다시 시도</button>
        </>
      ) : !loaded ? <p role="status">저장 카드를 불러오는 중이에요.</p> : (
        <>
          {card ? (
            <button className="order-selected-card" type="button" aria-haspopup="dialog" onClick={() => setManageOpen(true)}>
              <span><strong>{card.cardName}</strong><span>{card.maskedCardNumber}</span></span>
              <span aria-hidden="true">›</span>
            </button>
          ) : (
            <>
              <p>선택된 기본 카드가 없어요.</p>
              {addCard}
              <button type="button" aria-haspopup="dialog" onClick={() => setManageOpen(true)}>저장 카드 보기</button>
            </>
          )}
          {!canRegister && <p>카드 등록용 토스 클라이언트 키 또는 고객 정보가 없어요.</p>}
        </>
      )}
      {!manageOpen && notice && <p role="status">{notice}</p>}
      {!manageOpen && registrationError && <p role="alert">{registrationError}</p>}
      {manageOpen && (
        <dialog ref={dialog} className="saved-card-dialog" aria-labelledby="manage-card-title" onClose={() => setManageOpen(false)}>
          <button className="saved-card-close" type="button" aria-label="카드 관리 닫기" onClick={() => dialog.current?.close()}>×</button>
          <h2 id="manage-card-title">간편결제 카드 관리</h2>
          <p className="saved-card-description">저장된 카드를 선택하거나 새 카드를 등록할 수 있어요.</p>
          {addCard}
          {registrationError && <p role="alert">{registrationError}</p>}
          <CardList selected={card?.cardId} onSelect={(selected) => {
            setCard(selected)
            onSelectCard(selected.cardId)
            dialog.current?.close()
          }} />
        </dialog>
      )}
    </div>
  )
}
