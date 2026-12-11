import { cva } from 'class-variance-authority'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
export const buttonVariants = cva('button', {variants:{variant:{primary:'button-primary',outline:'button-outline',ghost:'button-ghost'}},defaultVariants:{variant:'primary'}})
export function Button({variant,className,...props}:React.ComponentProps<'button'> & {variant?:'primary'|'outline'|'ghost'}) {
 return <button className={twMerge(clsx(buttonVariants({variant}),className))} {...props}/>
}
