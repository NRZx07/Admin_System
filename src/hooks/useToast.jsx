import { createContext, useContext, useState, useCallback } from 'react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const toast = useCallback((message, type = 'success') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500)
  }, [])

  const remove = useCallback((id) => setToasts(prev => prev.filter(t => t.id !== id)), [])

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
        {toasts.map(t => (
          <div
            key={t.id}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium shadow-xl pointer-events-auto"
            style={{
              background: t.type === 'success' ? '#1a2e1a' : t.type === 'error' ? '#2e1a1a' : '#2a2310',
              border: `1px solid ${t.type === 'success' ? '#22c55e' : t.type === 'error' ? '#ef4444' : '#f59e0b'}`,
              color: t.type === 'success' ? '#4ade80' : t.type === 'error' ? '#f87171' : '#fbbf24',
              animation: 'slideIn .2s ease',
            }}
          >
            <span>{t.type === 'success' ? '✓' : t.type === 'error' ? '✕' : '⚠'}</span>
            <span style={{ color: '#f0ede8' }}>{t.message}</span>
            <button onClick={() => remove(t.id)} style={{ marginLeft: 8, background: 'none', border: 'none', color: '#666', cursor: 'pointer' }}>✕</button>
          </div>
        ))}
      </div>
      <style>{`@keyframes slideIn { from { opacity:0; transform:translateX(20px) } to { opacity:1; transform:translateX(0) } }`}</style>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
