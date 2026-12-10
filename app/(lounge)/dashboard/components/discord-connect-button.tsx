'use client'

import { linkSocial } from '@/lib/auth-client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

export function DiscordConnectButton() {
  const  [pending, setPending] = useState(false)
  const  [error, setError] = useState('')

async function handleConnect() {
  setPending(true)
  setError('')

  try {
    const result = await linkSocial({
      provider: 'discord',
      callbackURL: '/api/discord/sync',
    })

  if (result.error) {
    setError(result.error.message || 'Unable to connect Discord.')
  }
  } catch {
    setError('Something went wrong. Please try again.')
  } finally {
    setPending(false)
  }
}

return (
  <div>
    <Button onClick={handleConnect} disabled={pending}>
      Connect Discord
    </Button>
      </div>
      )
      }
