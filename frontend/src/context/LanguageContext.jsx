import { createContext, useContext, useEffect, useMemo, useState } from 'react'

import en from '../i18n/en'
import hi from '../i18n/hi'

const LanguageContext = createContext(null)

const STORAGE_KEY = 'language'

const getByPath = (obj, path) => {
  if (!obj || !path) return undefined
  return path.split('.').reduce((acc, key) => {
    if (acc && Object.prototype.hasOwnProperty.call(acc, key)) return acc[key]
    return undefined
  }, obj)
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'hi' ? 'hi' : 'en'
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, language)
  }, [language])

  const t = useMemo(() => {
    const dict = language === 'hi' ? hi : en

    return (key) => {
      const value = getByPath(dict, key)
      if (value !== undefined) return value
      const fallback = getByPath(en, key)
      return fallback !== undefined ? fallback : key
    }
  }, [language])

  const setLanguage = (next) => {
    setLanguageState(next === 'hi' ? 'hi' : 'en')
  }

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      translate: (key) => t(key),
      // convenient alias
      t,
    }),
    [language, t]
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export const useLanguage = () => {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}

