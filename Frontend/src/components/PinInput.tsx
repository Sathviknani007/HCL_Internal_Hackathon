import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react'

interface PinInputProps {
  id: string
  value: string
  onChange: (next: string) => void
  length?: number
  masked?: boolean
  hasError?: boolean
}

export function PinInput({
  id,
  value,
  onChange,
  length = 4,
  masked = true,
  hasError = false,
}: PinInputProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([])
  const chars = Array.from({ length }, (_, idx) => value[idx] ?? '')

  const setAt = (index: number, digit: string) => {
    const arr = chars.slice()
    arr[index] = digit
    onChange(arr.join('').replace(/ /g, '').slice(0, length))
  }

  const handleChange = (index: number, raw: string) => {
    const digit = raw.replace(/\D/g, '').slice(-1)
    setAt(index, digit)
    if (digit && index < length - 1) {
      inputsRef.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !chars[index] && index > 0) {
      inputsRef.current[index - 1]?.focus()
    }
    if (e.key === 'ArrowLeft' && index > 0) {
      inputsRef.current[index - 1]?.focus()
    }
    if (e.key === 'ArrowRight' && index < length - 1) {
      inputsRef.current[index + 1]?.focus()
    }
  }

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    onChange(pasted)
    const targetIdx = Math.min(pasted.length, length - 1)
    inputsRef.current[targetIdx]?.focus()
  }

  return (
    <div className="flex items-center gap-2.5" id={id}>
      {chars.map((char, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputsRef.current[idx] = el
          }}
          type={masked ? 'password' : 'text'}
          inputMode="numeric"
          maxLength={1}
          value={char}
          onChange={(e) => handleChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onPaste={handlePaste}
          aria-label={`PIN digit ${idx + 1}`}
          className={`tabular-nums h-12 w-12 rounded-xl border text-center text-lg font-extrabold text-[#17243A] transition-colors outline-none focus:border-[#F36F21] focus:ring-2 focus:ring-[#F36F21]/15 ${
            hasError ? 'border-[#B42318] bg-[#FEF3F2]/40' : 'border-[#D5DCE6] bg-white'
          }`}
        />
      ))}
    </div>
  )
}
