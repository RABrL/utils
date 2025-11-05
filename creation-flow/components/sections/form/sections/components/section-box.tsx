import { Text } from '@/components/text'
import { FadeBox } from '@repo/ui/components/base/fade-box'
import { LoadingBox } from '@repo/ui/components/base/loading-box'
import { cn } from '@repo/ui/utils'
import React from 'react'

export function SectionBox({
  children,
  header,
  isFade,
  isLoading,
  className
}: {
  children?: React.ReactNode
  header: string | React.ReactNode
  isFade?: boolean
  isLoading?: boolean
  className?: string
}) {
  return (
    <div className={cn('relative', className)}>
      <FadeBox isFade={isFade}>
        <LoadingBox isLoading={isLoading}>
          <div className="flex flex-col gap-5">
            {typeof header === 'string' ? (
              <Text variant="span" className="text-xl font-bold">
                {header}
              </Text>
            ) : (
              header
            )}
            {children}
          </div>
        </LoadingBox>
      </FadeBox>
    </div>
  )
}
