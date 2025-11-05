import { Button, ButtonProps } from '@repo/ui/components/base/button'

type Props = Omit<ButtonProps, 'variant' | 'size'>

export function TextButton({ children, ...props }: Props) {
  return (
    <Button variant="text" size="text" {...props}>
      {children}
    </Button>
  )
}
