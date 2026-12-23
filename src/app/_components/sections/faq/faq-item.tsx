'use client'

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@components/ui/collapsible'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useState } from 'react'

interface FaqItemProps {
  question: string
  answer: string
}

const EASE = [0.32, 0.72, 0, 1] as const
const ICON_SPRING = { type: 'spring', stiffness: 320, damping: 22 } as const

export function FaqItem({ question, answer }: FaqItemProps) {
  const [open, setOpen] = useState(false)

  return (
    <MotionConfig reducedMotion="user">
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        className="border-b border-dotted border-dash/80 py-[22px]"
      >
        <CollapsibleTrigger className="group/row -my-[22px] flex w-full cursor-pointer items-center justify-between gap-4 py-[22px] text-left text-[15px] font-semibold">
          <span className="ak-list-row">{question}</span>
          <span
            aria-hidden="true"
            className="relative my-[7px] size-3.5 shrink-0 text-primary transition-transform duration-200 ease-out group-hover/row:scale-120 group-active/row:scale-80 motion-reduce:transition-none"
          >
            <motion.span
              className="absolute inset-x-0 top-1/2 -mt-px h-0.5 rounded-full bg-current"
              initial={false}
              animate={{ rotate: open ? 180 : 0 }}
              transition={ICON_SPRING}
            />
            <motion.span
              className="absolute inset-x-0 top-1/2 -mt-px h-0.5 rounded-full bg-current"
              initial={false}
              animate={{ rotate: open ? 180 : 90 }}
              transition={ICON_SPRING}
            />
          </span>
        </CollapsibleTrigger>
        <AnimatePresence initial={false}>
          {open && (
            <CollapsibleContent forceMount asChild>
              <motion.div
                className="overflow-hidden"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{
                  height: { duration: 0.35, ease: EASE },
                  opacity: { duration: 0.25, ease: 'easeOut' },
                }}
              >
                <motion.p
                  className="pt-3 text-body"
                  initial={{ y: -8 }}
                  animate={{ y: 0 }}
                  exit={{ y: -8 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  {answer}
                </motion.p>
              </motion.div>
            </CollapsibleContent>
          )}
        </AnimatePresence>
      </Collapsible>
    </MotionConfig>
  )
}
