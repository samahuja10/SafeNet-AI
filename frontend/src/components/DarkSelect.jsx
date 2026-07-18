import { useEffect, useId, useMemo, useRef, useState } from 'react'

export default function DarkSelect({
  label,
  value,
  onChange,
  options = [],
  placeholder = 'Select...',
  disabled = false,
  name,
  className = '',
}) {
  const id = useId()
  const buttonRef = useRef(null)
  const listRef = useRef(null)
  const [open, setOpen] = useState(false)

  const selectedOption = useMemo(() => {
    return options.find((o) => String(o.value) === String(value)) || null
  }, [options, value])

  const displayValue = selectedOption ? selectedOption.label : placeholder

  useEffect(() => {
    const onDocMouseDown = (e) => {
      if (!open) return
      const btn = buttonRef.current
      const list = listRef.current
      if (btn?.contains(e.target)) return
      if (list?.contains(e.target)) return
      setOpen(false)
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onDocMouseDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onDocMouseDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const activate = (nextValue) => {
    if (disabled) return
    setOpen(false)
    onChange?.({
      target: {
        name,
        value: nextValue,
      },
    })
  }

  return (
    <div className={`relative ${className}`}>
      {label ? (
        <label htmlFor={`${id}-btn`} className="mb-1 block text-sm text-slate-300">
          {label}
        </label>
      ) : null}

      <button
        id={`${id}-btn`}
        ref={buttonRef}
        type="button"
        className="darkselect__button"
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((p) => !p)}
      >
        <span className={selectedOption ? 'darkselect__value' : 'darkselect__placeholder'}>
          {displayValue}
        </span>
        <span className="darkselect__chevron" aria-hidden>
          ▾
        </span>
      </button>

      {open ? (
        <ul
          ref={listRef}
          className="darkselect__list"
          role="listbox"
          tabIndex={-1}
          aria-labelledby={`${id}-btn`}
        >
          {options.map((opt) => {
            const active = selectedOption && String(opt.value) === String(selectedOption.value)
            return (
              <li key={String(opt.value)} role="option" aria-selected={active}>
                <button
                  type="button"
                  className={`darkselect__option ${active ? 'darkselect__option--active' : ''}`}
                  onClick={() => activate(opt.value)}
                >
                  {opt.label}
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}

