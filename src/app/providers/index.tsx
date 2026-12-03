import type { PropsWithChildren } from 'react'

import { Toaster } from '@/shared/ui'

import { ThemeSync } from './ThemeSync'

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <>
      <ThemeSync />
      {children}
      <Toaster />
    </>
  )
}
