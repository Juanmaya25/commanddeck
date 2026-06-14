import { useEffect, useRef, useState } from 'react'
import { SUGGESTED_QUESTIONS } from '../copilot/copilot'
import { useStore } from '../store/useStore'
import { IconSend, IconSpark } from './icons'

interface Props {
  open?: boolean
}

export function Copilot({ open = false }: Props) {
  const chat = useStore((s) => s.chat)
  const thinking = useStore((s) => s.thinking)
  const sendMessage = useStore((s) => s.sendMessage)
  const [draft, setDraft] = useState('')
  const threadRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight, behavior: 'smooth' })
  }, [chat, thinking])

  const submit = (text: string) => {
    sendMessage(text)
    setDraft('')
  }

  return (
    <aside className={`copilot ${open ? 'open' : ''}`} aria-label="AI copilot">
      <div className="copilot__head">
        <span className="copilot__badge">
          <IconSpark width={17} height={17} />
        </span>
        <div>
          <b>Copilot</b>
          <span>Answers from live business data</span>
        </div>
      </div>

      <div className="thread" ref={threadRef}>
        {chat.map((m) => (
          <div key={m.id} className={`msg msg--${m.role} fade-in`}>
            <div className="msg__bubble">{m.text}</div>
          </div>
        ))}
        {thinking && (
          <div className="msg msg--assistant">
            <div className="msg__bubble" style={{ padding: 0 }}>
              <span className="typing">
                <i /><i /><i />
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="chips">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button key={q} className="chip" onClick={() => submit(q)} disabled={thinking}>
            {q}
          </button>
        ))}
      </div>

      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault()
          if (draft.trim()) submit(draft)
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ask about the business…"
          aria-label="Ask the copilot"
        />
        <button type="submit" disabled={thinking || !draft.trim()} aria-label="Send">
          <IconSend width={16} height={16} />
        </button>
      </form>
    </aside>
  )
}
