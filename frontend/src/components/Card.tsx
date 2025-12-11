import React from 'react'

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white/80 dark:bg-slate-800/80 rounded-lg shadow-sm p-4 sm:p-6 ${className}`}>
      {children}
    </div>
  )
}

export default Card
