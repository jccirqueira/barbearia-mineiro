import { createContext, useContext, useState, useEffect } from 'react'

const ThemeContext = createContext(null)

const lightTheme = {
  '--color-barber-bg': '#f5f5f5',
  '--color-barber-card': '#ffffff',
  '--color-barber-gold': '#C5A059',
  '--text-primary': '#1a1a1a',
  '--text-secondary': '#666666',
}

const darkTheme = {
  '--color-barber-bg': '#121212',
  '--color-barber-card': '#1E1E1E',
  '--color-barber-gold': '#C5A059',
  '--text-primary': '#ffffff',
  '--text-secondary': '#9ca3af',
}

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => {
    const stored = localStorage.getItem('theme')
    return stored !== null ? stored === 'dark' : true
  })

  useEffect(() => {
    const root = document.documentElement
    const theme = dark ? darkTheme : lightTheme
    Object.entries(theme).forEach(([key, val]) => {
      root.style.setProperty(key, val)
    })
    document.documentElement.classList.toggle('light', !dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  const toggle = () => setDark(prev => !prev)

  return (
    <ThemeContext.Provider value={{ dark, toggle }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used within ThemeProvider')
  return context
}
