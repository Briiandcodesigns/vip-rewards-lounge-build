'use client'

import { useActionState, useEffect, useRef } from 'react'
import { useFormStatus } from 'react-dom'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { ActionState } from '@/lib/action-state'

type Props = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>
  children: React.ReactNode
  className?: string
  resetOnSuccess?: boolean
}

export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess = false,
}: Props) {
  const [state, formAction] = useActionState(action, null)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state?.ok && resetOnSuccess) formRef.current?.reset()
  }, [state, resetOnSuccess])

  return (
    <form
      ref={formRef}
      action={formAction}
      className={cn('flex flex-col gap-3', className)}
    >
      {children}
      <p
        role="status"
        aria-live="polite"
        className={cn(
          'text-sm leading-relaxed empty:hidden',
          state?.ok ? 'text-gold' : 'text-destructive',
        )}
      >
        {state?.message ?? ''}
      </p>
    </form>
  )
}

export function SubmitButton({
  children,
  name,
  value,
  variant = 'default',
  size = 'default',
  className,
}: {
  children: React.ReactNode
  name?: string
  value?: string
  variant?: 'default' | 'outline' | 'ghost' | 'secondary' | 'destructive'
  size?: 'default' | 'sm' | 'lg'
  className?: string
}) {
  const { pending } = useFormStatus()
  return (
    <Button
      type="submit"
      name={name}
      value={value}
      variant={variant}
      size={size}
      disabled={pending}
      aria-disabled={pending}
      className={className}
    >
      {children}
    </Button>
  )
}
