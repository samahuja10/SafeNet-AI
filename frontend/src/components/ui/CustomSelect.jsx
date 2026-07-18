import { useEffect, useId, useMemo, useRef, useState } from 'react'

/**
 * CustomSelect
 * - Accessible (listbox)
 * - Keyboard navigation: Up/Down, Enter, Esc
 * - Click outside closes
 * - Theme support via existing `html.dark` class
 */
export default function CustomSelect({
  label,
  value,
  onChange,
  options = [],
  placeholder = 'Select...',
  disabled = false,
  name,
  className = '',
  getOptionValue = (opt) => opt.value,
  getOptionLabel = (opt) => opt.label,
}) {
  const id = useId()
  const buttonRef = useRef(null)
  const listRef = useRef(null)
  const optionRefs = useRef(new Map())

  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const selectedOption = useMemo(() => {
    const target = value
    return (
      options.find((o) => String(getOptionValue(o)) === String(target)) || null
    )
  }, [options, value, getOptionValue])

  const displayValue = selectedOption ? getOptionLabel(selectedOption) : placeholder

  useEffect(() => {
    if (!open) return

    const selectedIdx = selectedOption
      ? options.findIndex((o) => String(getOptionValue(o)) === String(getOptionValue(selectedOption)))
      : -1

    setActiveIndex(selectedIdx >= 0 ? selectedIdx : 0)
  }, [open, options, selectedOption, getOptionValue])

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
      if (!open) return
      if (e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
        buttonRef.current?.focus()
        return
      }

      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIndex((prev) => {
          if (!options.length) return -1
          if (prev < 0) return e.key === 'ArrowDown' ? 0 : options.length - 1
          const next = e.key === 'ArrowDown' ? prev + 1 : prev - 1
          return Math.max(0, Math.min(options.length - 1, next))
        })
        return
      }

      if (e.key === 'Enter') {
        e.preventDefault()
        const opt = options[activeIndex]
        if (!opt) return
        onChange?.({
          target: {
            name,
            value: getOptionValue(opt),
          },
        })
        setOpen(false)
        buttonRef.current?.focus()
      }
    }

    document.addEventListener('mousedown', onDocMouseDown)
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('mousedown', onDocMouseDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, options, activeIndex, onChange, name, getOptionValue])

  useEffect(() => {
    if (!open) return
    if (activeIndex < 0) return
    const opt = options[activeIndex]
    if (!opt) return
    const key = String(getOptionValue(opt))
    const node = optionRefs.current.get(key)
    node?.focus()
  }, [activeIndex, open, options, getOptionValue])

  const toggleOpen = () => {
    if (disabled) return
    setOpen((p) => !p)
  }

  const handlePick = (opt) => {
    if (disabled) return
    onChange?.({
      target: {
        name,
        value: getOptionValue(opt),
      },
    })
    setOpen(false)
    buttonRef.current?.focus()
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
        className="customselect__button"
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={toggleOpen}
      >
        <span className={selectedOption ? 'customselect__value' : 'customselect__placeholder'}>
          {displayValue}
        </span>
        <span className="customselect__chevron" aria-hidden>
          ▾
        </span>
      </button>

      {/* Absolutely positioned dropdown overlay; does not affect layout */}
      <ul
        ref={listRef}
        className={`customselect__list ${open ? 'customselect__list--open' : 'customselect__list--closed'}`}
        role="listbox"
        aria-labelledby={`${id}-btn`}
        tabIndex={-1}
        aria-hidden={!open}
        onClick={(e) => e.stopPropagation()}
        style={{
          display: open ? 'block' : 'none',
        }}
      >
        {options.map((opt, idx) => {
          const optValue = getOptionValue(opt)
          const optLabel = getOptionLabel(opt)
          const isSelected = selectedOption
            ? String(optValue) === String(getOptionValue(selectedOption))
            : false
          const isActive = idx === activeIndex

          return (
            <li key={String(optValue)} role="option" aria-selected={isSelected}>
              <button
                type="button"
                ref={(node) => {
                  optionRefs.current.set(String(optValue), node)
                }}
                className={`customselect__option ${isActive ? 'customselect__option--active' : ''} ${isSelected ? 'customselect__option--selected' : ''}`}
                onClick={() => handlePick(opt)}
              >
                <span className="customselect__option-label">{optLabel}</span>
                {isSelected ? <span className="customselect__check" aria-hidden>✓</span> : null}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}


