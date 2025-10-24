'use client'

import * as React from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import {
  DayPicker,
  type ClassNames,
  type DayPickerDefaultProps,
  type DayPickerSingleProps,
  type DayPickerMultipleProps,
  type DayPickerRangeProps,
} from 'react-day-picker'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

// Extra surface your app might rely on
type ExtraProps = {
  className?: string
  classNames?: Partial<ClassNames>
  buttonVariant?: React.ComponentProps<typeof Button>['variant'] // kept for API parity, not used internally
}

/** Public overloads so callers get correct types per mode */
export function Calendar(
  props: Omit<DayPickerDefaultProps, 'classNames' | 'components'> & ExtraProps
): JSX.Element
export function Calendar(
  props: Omit<DayPickerSingleProps, 'classNames' | 'components'> & ExtraProps
): JSX.Element
export function Calendar(
  props: Omit<DayPickerMultipleProps, 'classNames' | 'components'> & ExtraProps
): JSX.Element
export function Calendar(
  props: Omit<DayPickerRangeProps, 'classNames' | 'components'> & ExtraProps
): JSX.Element

/** Implementation */
export function Calendar({
  className,
  classNames,
  buttonVariant, // not used internally
  ...props
}: any) {
  // Base (mode-agnostic) classNames — safe across v9 modes
  const base: Partial<ClassNames> = {
    root: cn('bg-background p-3 w-fit'),
    months: cn('flex flex-col md:flex-row gap-4'),
    month: cn('space-y-3'),
    caption: cn('flex items-center justify-center h-8 w-full px-8'),
    caption_label: cn('text-sm font-medium select-none'),
    nav: cn('absolute inset-x-0 top-0 flex items-center justify-between gap-1 px-3'),
    nav_button: cn('h-8 w-8 p-0 inline-flex items-center justify-center'),
    nav_button_previous: cn('h-8 w-8 p-0 inline-flex items-center justify-center'),
    nav_button_next: cn('h-8 w-8 p-0 inline-flex items-center justify-center'),
    table: cn('w-full border-collapse'),
    head_row: cn('flex'),
    head_cell: cn(
      'text-muted-foreground rounded-md flex-1 font-normal text-[0.8rem] select-none'
    ),
    row: cn('flex w-full mt-2'),
    cell: cn('relative aspect-square w-full text-center select-none'),
    day: cn(
      'h-9 w-9 p-0 font-normal leading-none inline-flex items-center justify-center'
    ),
    day_selected: cn('bg-primary text-primary-foreground rounded-md'),
    day_today: cn(
      'bg-accent text-accent-foreground rounded-md data-[selected=true]:rounded-none'
    ),
    day_outside: cn('text-muted-foreground aria-selected:text-muted-foreground'),
    day_disabled: cn('text-muted-foreground opacity-50'),
    weeknumber: cn('select-none text-muted-foreground text-[0.8rem] w-8'),
    ...classNames,
  }

  // Only add range-specific keys if the caller actually asked for range mode
  const rangeExtras: Partial<ClassNames> =
    props?.mode === 'range'
      ? {
          day_range_start: 'rounded-l-md bg-accent text-accent-foreground',
          day_range_middle: 'rounded-none bg-accent text-accent-foreground',
          day_range_end: 'rounded-r-md bg-accent text-accent-foreground',
        }
      : {}

  // Safe default; caller can override via props
  const captionLayout = props?.captionLayout ?? 'buttons'

  return (
    <DayPicker
      {...(props as React.ComponentProps<typeof DayPicker>)} // avoid leaking a union into JSX
      captionLayout={captionLayout}
      className={cn('relative group/calendar', className)}
      classNames={{ ...base, ...rangeExtras }}
      components={{
        IconLeft: (iconProps) => <ChevronLeftIcon className="h-4 w-4" {...iconProps} />,
        IconRight: (iconProps) => <ChevronRightIcon className="h-4 w-4" {...iconProps} />,
      }}
    />
  )
}

/** Optional convenience button; not injected into DayPicker */
type CalendarDayButtonProps = React.ComponentProps<typeof Button>
export function CalendarDayButton({ className, ...props }: CalendarDayButtonProps) {
  return (
    <Button
      variant="ghost"
      size="icon"
      className={cn('aspect-square h-9 w-9 font-normal leading-none', className)}
      {...props}
    />
  )
}
