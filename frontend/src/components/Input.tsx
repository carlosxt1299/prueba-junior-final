import React from 'react'

type InputProps = React.InputHTMLAttributes<HTMLInputElement>

export function Input(props: InputProps) {
  return (
    <input
      {...props}
      className={`border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 ${props.className ?? ''}`}
    />
  )
}

export default Input
