'use client'

import { cn } from 'cn'
import { motion, useReducedMotion } from 'motion/react'
import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  HubFace,
  type HubSource,
  type HubTrace,
  TRACE,
  timeline,
} from './hub-face'

interface MethodStage {
  key: string
  tag: string
  title: string
  desc: string
}

interface MethodDiagramProps {
  note: string
  steps: MethodStage[]
  labels: {
    diagram: string
    measuring: string
    before: string
    after: string
    beforeValue: string
    afterValue: string
    guesswork: string
    guessworkNote: string
  }
}

const CHECKS = ['lint', 'types', 'tests', 'deploy'] as const
const CHECK_X = [326, 362, 398, 440] as const
const IN_PATHS = [
  'M190,44 H248 Q260,44 260,56 V98 Q260,110 272,110 H320',
  'M190,176 H248 Q260,176 260,164 V122 Q260,110 272,110 H320',
] as const
const M_IN = [
  'M75,0 V10 Q75,22 87,22 H138 Q150,22 150,34 V48',
  'M225,0 V10 Q225,22 213,22 H162 Q150,22 150,34 V48',
] as const
const M_OUT_OK = 'M150,0 V8 Q150,20 138,20 H87 Q75,20 75,32 V39'
const M_OUT_BLOCKED = 'M150,0 V8 Q150,20 162,20 H213 Q225,20 225,32 V39'
const OUT_OK = 'M440,110 H488 Q500,110 500,98 V56 Q500,44 512,44 H548'
const OUT_BLOCKED = 'M440,110 H488 Q500,110 500,122 V164 Q500,176 512,176 H548'

const HITS = [
  {
    from: 'lcp',
    hover: 0,
    box: 'top-[3.7%] left-[6.5%] h-[18.5%] w-[20.5%]',
  },
  {
    from: 'inp',
    hover: 0,
    box: 'top-[63.9%] left-[6.5%] h-[18.5%] w-[20.5%]',
  },
  {
    from: 'hub',
    hover: 1,
    box: 'top-[13.9%] left-[43.2%] h-[55.6%] w-[16.2%]',
  },
] as const satisfies readonly {
  from: HubSource
  hover: number
  box: string
}[]

const CENTERED = {
  transformBox: 'fill-box',
  transformOrigin: 'center',
} as const

const pad = (value: number) => String(value).padStart(2, '0')

function Connector({
  d,
  lit,
  dashed,
}: {
  d: string
  lit: boolean
  dashed: boolean
}) {
  return (
    <path
      d={d}
      fill="none"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeDasharray={dashed ? '2 5' : undefined}
      className={cn(
        'transition-colors duration-500',
        lit ? 'stroke-primary' : 'stroke-foreground/35',
      )}
    />
  )
}

const timing = (delay: number, dur = 0) =>
  ({ '--d': `${delay}ms`, '--t': `${dur}ms` }) as CSSProperties

function Packet({
  d,
  tone,
  delay,
  dur,
}: {
  d: string
  tone: string
  delay: number
  dur: number
}) {
  return (
    <path
      d={d}
      pathLength={1}
      fill="none"
      strokeWidth="2.6"
      strokeLinecap="round"
      className={cn('diagram-packet', tone)}
      style={timing(delay, dur)}
    />
  )
}

function Badge({
  x,
  y,
  ok,
  show,
  pulse,
}: {
  x: number
  y: number
  ok: boolean
  show: boolean
  pulse?: { id: number; delay: number } | null
}) {
  return (
    <g
      transform={`translate(${x},${y})`}
      className={cn(
        'transition-opacity duration-500',
        show ? 'opacity-100' : 'opacity-70',
      )}
    >
      {pulse ? (
        <circle
          key={pulse.id}
          r="11"
          fill="none"
          strokeWidth="1.5"
          className={cn(
            'diagram-pulse',
            ok ? 'stroke-primary' : 'stroke-destructive',
          )}
          style={timing(pulse.delay)}
        />
      ) : null}
      <circle
        r="11"
        className={cn(
          'fill-background',
          ok ? 'stroke-primary' : 'stroke-destructive',
        )}
      />
      <path
        d={
          ok
            ? 'M-4,0.5 L-1,3.5 L4.5,-3'
            : 'M-3.5,-3.5 L3.5,3.5 M3.5,-3.5 L-3.5,3.5'
        }
        fill="none"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={ok ? 'stroke-primary' : 'stroke-destructive'}
      />
    </g>
  )
}

const HEX_RIM =
  '0.00,-54.54 47.23,-27.27 47.23,27.27 0.00,54.54 -47.23,27.27 -47.23,-27.27'
const HEX_INSET =
  '0.00,-44.54 38.57,-22.27 38.57,22.27 0.00,44.54 -38.57,22.27 -38.57,-22.27'
const HEX_FACE =
  '0.00,-41.54 35.97,-20.77 35.97,20.77 0.00,41.54 -35.97,20.77 -35.97,-20.77'

function HubDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stopColor="var(--hub-rim-a)" />
        <stop offset="0.45" stopColor="var(--hub-rim-b)" />
        <stop offset="1" stopColor="var(--hub-rim-c)" />
      </linearGradient>
      <linearGradient id={`${id}-face`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="var(--hub-face-a)" />
        <stop offset="1" stopColor="var(--hub-face-b)" />
      </linearGradient>
      <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
        <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <pattern
        id={`${id}-dots`}
        width="3"
        height="3"
        patternUnits="userSpaceOnUse"
      >
        <circle
          cx="1.5"
          cy="1.5"
          r="0.55"
          fill="var(--hub-dot)"
          opacity="0.14"
        />
      </pattern>
    </defs>
  )
}

function Hub({ id }: { id: string }) {
  return (
    <g strokeLinejoin="round">
      <g style={{ filter: 'drop-shadow(0 16px 14px var(--hub-shadow))' }}>
        <polygon
          points={HEX_RIM}
          strokeWidth="21"
          fill="var(--hub-outline)"
          stroke="var(--hub-outline)"
        />
      </g>
      <polygon
        points={HEX_RIM}
        strokeWidth="19"
        fill={`url(#${id}-rim)`}
        stroke={`url(#${id}-rim)`}
      />
      <polygon
        points={HEX_RIM}
        fill="none"
        strokeWidth="1"
        stroke={`url(#${id}-edge)`}
        transform="scale(1.17)"
      />
      <polygon
        points={HEX_INSET}
        strokeWidth="11"
        fill="var(--hub-gap)"
        stroke="var(--hub-gap)"
      />
      <polygon
        points={HEX_FACE}
        strokeWidth="10"
        fill={`url(#${id}-face)`}
        stroke={`url(#${id}-face)`}
      />
      <polygon
        points={HEX_FACE}
        strokeWidth="10"
        fill={`url(#${id}-dots)`}
        stroke={`url(#${id}-dots)`}
      />
    </g>
  )
}

function Glyph({
  y,
  kind,
  lit,
}: {
  y: number
  kind: 'gauge' | 'pulse'
  lit: boolean
}) {
  return (
    <g transform={`translate(54,${y})`}>
      <rect
        width="20"
        height="20"
        rx="6"
        fill="none"
        className={cn(
          'transition-colors duration-500',
          lit ? 'stroke-primary' : 'stroke-foreground/70',
        )}
        strokeWidth="1.3"
      />
      {kind === 'gauge' ? (
        <path
          d="M5.5,13.5 A5.5,5.5 0 1 1 14.5,13.5 M10,10 L12.5,7"
          fill="none"
          strokeWidth="1.3"
          strokeLinecap="round"
          className={cn(
            'transition-colors duration-500',
            lit ? 'stroke-primary' : 'stroke-foreground/70',
          )}
        />
      ) : (
        <path
          d="M4,10 H7 L9,5.5 L11.5,14.5 L13,10 H16"
          fill="none"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            'transition-colors duration-500',
            lit ? 'stroke-primary' : 'stroke-foreground/70',
          )}
        />
      )}
    </g>
  )
}

function MiniGlyph({ kind }: { kind: 'gauge' | 'pulse' }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className="size-7 stroke-foreground/70"
      fill="none"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="0.5" y="0.5" width="19" height="19" rx="6" />
      <path
        d={
          kind === 'gauge'
            ? 'M5.5,13.5 A5.5,5.5 0 1 1 14.5,13.5 M10,10 L12.5,7'
            : 'M4,10 H7 L9,5.5 L11.5,14.5 L13,10 H16'
        }
      />
    </svg>
  )
}

function Node({
  title,
  note,
  tone,
  children,
  onTrace,
}: {
  title: string
  note: string
  tone: string
  children?: ReactNode
  onTrace?: () => void
}) {
  const body = (
    <>
      {children}
      <span className="text-[15px] font-medium text-foreground">{title}</span>
      <span className={cn('font-mono text-[12px]', tone)}>{note}</span>
    </>
  )
  const frame = 'flex flex-col items-center gap-2 px-3 py-2 text-center'

  return onTrace ? (
    <button
      type="button"
      onClick={onTrace}
      className={cn(frame, 'diagram-hit')}
    >
      {body}
    </button>
  ) : (
    <div className={frame}>{body}</div>
  )
}

export function MethodDiagram({ note, steps, labels }: MethodDiagramProps) {
  const reduce = useReducedMotion()
  const [hover, setHover] = useState(-1)
  const [pin, setPin] = useState(-1)
  const [trace, setTrace] = useState<HubTrace | null>(null)
  const count = useRef(0)

  useEffect(() => {
    if (!trace) return
    const id = setTimeout(() => setTrace(null), timeline(trace.from).total)
    return () => clearTimeout(id)
  }, [trace])

  const run = (from: HubSource) => {
    count.current += 1
    setTrace({ id: count.current, from })
  }

  const on = hover >= 0 ? hover : pin
  const idle = on < 0
  const spring = reduce
    ? { duration: 0 }
    : ({ type: 'spring', bounce: 0, duration: 0.5 } as const)

  const times = trace ? timeline(trace.from) : null
  const pulse = trace && times ? { id: trace.id, delay: times.pulse } : null
  const hubActive = on === 1 || trace !== null
  const status = trace ? `${labels.after} ${labels.afterValue}` : ''
  const inPaths = (paths: readonly string[]) =>
    trace && trace.from !== 'hub' ? (
      <Packet
        key={trace.id}
        d={paths[trace.from === 'lcp' ? 0 : 1] ?? ''}
        tone="stroke-foreground"
        delay={TRACE.inDelay}
        dur={TRACE.inDur}
      />
    ) : null
  const outPath = (d: string) =>
    trace && times ? (
      <Packet
        key={trace.id}
        d={d}
        tone="stroke-primary"
        delay={times.out}
        dur={TRACE.outDur}
      />
    ) : null

  const leftLit = idle || on === 0 || on === 1
  const rightLit = idle || on === 1 || on === 2
  const checked = CHECKS.length - 1
  const faded = (index: number) => on >= 0 && on !== index
  const stage = (index: number) => ({
    opacity: faded(index) ? 0.45 : 1,
    scale: faded(index) ? 0.99 : 1,
  })

  return (
    <div>
      <p className="mx-auto max-w-4xl text-pretty px-6 text-center text-base leading-7 text-body">
        {note}
      </p>

      <div className="mt-8 mb-12 border-y border-border/70 md:mb-16">
        <div className="mx-auto grid max-w-6xl gap-px bg-border max-md:border-x max-md:border-border md:grid-cols-3">
          {steps.map((step, index) => {
            const active = on === index

            return (
              <button
                key={step.key}
                type="button"
                aria-pressed={pin === index}
                onMouseEnter={() => setHover(index)}
                onMouseLeave={() => setHover(-1)}
                onFocus={() => setHover(index)}
                onBlur={() => setHover(-1)}
                onClick={() =>
                  setPin((value) => (value === index ? -1 : index))
                }
                className="group dotcell relative cursor-pointer overflow-hidden bg-background text-left"
                data-active={active}
              >
                <span
                  className={cn(
                    'relative flex flex-col gap-2 p-6 transition-[transform,scale,opacity] duration-500 ease-out group-hover:scale-[1.05] md:px-10 md:py-10',
                    faded(index) ? 'opacity-55' : 'opacity-100',
                  )}
                >
                  <span className="text-[13px] font-semibold text-primary tabular-nums">
                    {pad(index + 1)} {step.tag}
                  </span>
                  <span className="text-[18px] leading-tight font-semibold tracking-[-0.015em] text-foreground">
                    {step.title}
                  </span>
                  <span className="text-[15px] leading-snug text-body">
                    {step.desc}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <output className="sr-only">{status}</output>

      <div className="mx-auto hidden w-full max-w-6xl px-6 md:block md:px-10">
        <div className="relative mx-auto w-full max-w-[940px]">
          <svg
            viewBox="0 20 740 216"
            role="img"
            aria-label={labels.diagram}
            className="block h-auto w-full overflow-visible"
          >
            <HubDefs id="dh" />
            <Connector d={IN_PATHS[0]} lit={leftLit} dashed={false} />
            <Connector d={IN_PATHS[1]} lit={leftLit} dashed={false} />
            <Connector d={OUT_OK} lit={rightLit} dashed={false} />
            <Connector d={OUT_BLOCKED} lit={false} dashed />
            {inPaths(IN_PATHS)}
            {outPath(OUT_OK)}

            <motion.g
              style={CENTERED}
              animate={stage(0)}
              transition={spring}
              onPointerEnter={() => setHover(0)}
              onPointerLeave={() => setHover(-1)}
            >
              <Glyph y={35} kind="gauge" lit={leftLit} />
              <text
                x="84"
                y="41"
                fontSize="14.5"
                fontWeight="500"
                className="fill-foreground"
              >
                LCP
              </text>
              <text
                x="84"
                y="58"
                fontSize="11.5"
                className="fill-muted-foreground font-mono"
              >
                {`${labels.before} ${labels.beforeValue}`}
              </text>
              <Glyph y={166} kind="pulse" lit={leftLit} />
              <text
                x="84"
                y="172"
                fontSize="14.5"
                fontWeight="500"
                className="fill-foreground"
              >
                INP · CLS
              </text>
              <text
                x="84"
                y="189"
                fontSize="11.5"
                className="fill-muted-foreground font-mono"
              >
                {labels.measuring}
              </text>
            </motion.g>

            <motion.g
              style={CENTERED}
              animate={stage(1)}
              transition={spring}
              onPointerEnter={() => setHover(1)}
              onPointerLeave={() => setHover(-1)}
            >
              <g transform="translate(380,110)">
                <Hub id="dh" />
              </g>
              <text
                x="380"
                y="196"
                textAnchor="middle"
                fontSize="11"
                fontWeight="500"
                className="fill-foreground"
              >
                {steps[1]?.tag}
              </text>
              {CHECKS.map((check, index) => (
                <text
                  key={check}
                  x={(CHECK_X[index] ?? 380) - 4}
                  y="213"
                  textAnchor="middle"
                  fontSize="9.5"
                  className={cn(
                    'font-mono transition-colors duration-500',
                    (idle || on === 1) && checked >= index
                      ? 'fill-primary'
                      : 'fill-muted-foreground',
                  )}
                >
                  {check}
                </text>
              ))}
            </motion.g>

            <motion.g
              style={CENTERED}
              animate={stage(2)}
              transition={spring}
              onPointerEnter={() => setHover(2)}
              onPointerLeave={() => setHover(-1)}
            >
              <Badge x={500} y={77} ok show={rightLit} pulse={pulse} />
              <Badge x={500} y={143} ok={false} show={idle || on === 2} />
              <text
                x="566"
                y="41"
                fontSize="14.5"
                fontWeight="500"
                className="fill-foreground"
              >
                LCP −75%
              </text>
              <text
                x="566"
                y="58"
                fontSize="11.5"
                className="fill-primary font-mono"
              >
                {`${labels.after} ${labels.afterValue}`}
              </text>
              <text
                x="566"
                y="172"
                fontSize="14.5"
                fontWeight="500"
                className="fill-foreground"
              >
                {labels.guesswork}
              </text>
              <text
                x="566"
                y="189"
                fontSize="11.5"
                className="fill-destructive font-mono"
              >
                {labels.guessworkNote}
              </text>
            </motion.g>
          </svg>

          <HubFace
            active={hubActive}
            trace={trace}
            reduced={!!reduce}
            className="pointer-events-none absolute top-[41.67%] left-[51.35%] aspect-square h-auto w-[8.9%] -translate-x-1/2 -translate-y-1/2"
          />

          {HITS.map(({ from, hover: group, box }) => (
            <button
              key={from}
              type="button"
              aria-label={
                from === 'lcp'
                  ? 'LCP'
                  : from === 'inp'
                    ? 'INP · CLS'
                    : (steps[1]?.tag ?? '')
              }
              onClick={() => run(from)}
              onMouseEnter={() => setHover(group)}
              onMouseLeave={() => setHover(-1)}
              onFocus={() => setHover(group)}
              onBlur={() => setHover(-1)}
              className={cn('diagram-hit absolute', box)}
            />
          ))}
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-sm flex-col px-6 md:hidden">
        <div className="grid grid-cols-2">
          <Node
            title="LCP"
            note={`${labels.before} ${labels.beforeValue}`}
            tone="text-muted-foreground"
            onTrace={() => run('lcp')}
          >
            <MiniGlyph kind="gauge" />
          </Node>
          <Node
            title="INP · CLS"
            note={labels.measuring}
            tone="text-muted-foreground"
            onTrace={() => run('inp')}
          >
            <MiniGlyph kind="pulse" />
          </Node>
        </div>

        <svg
          viewBox="0 0 300 48"
          className="block h-auto w-full overflow-visible"
          aria-hidden="true"
        >
          <Connector d={M_IN[0]} lit={leftLit} dashed={false} />
          <Connector d={M_IN[1]} lit={leftLit} dashed={false} />
          {inPaths(M_IN)}
        </svg>

        <div className="-mt-2 flex flex-col items-center gap-1">
          <button
            type="button"
            aria-label={steps[1]?.tag}
            onClick={() => run('hub')}
            className="diagram-hit relative size-36"
          >
            <svg
              viewBox="-72 -72 144 144"
              className="size-36 overflow-visible"
              aria-hidden="true"
            >
              <HubDefs id="dm" />
              <Hub id="dm" />
            </svg>
            <HubFace
              active={hubActive}
              trace={trace}
              reduced={!!reduce}
              className="pointer-events-none absolute top-1/2 left-1/2 aspect-square h-auto w-[45.8%] -translate-x-1/2 -translate-y-1/2"
            />
          </button>
          <span className="text-[13px] font-medium text-foreground">
            {steps[1]?.tag}
          </span>
          <span className="font-mono text-[11px] text-muted-foreground">
            {CHECKS.join('  ')}
          </span>
        </div>

        <svg
          viewBox="0 0 300 64"
          className="block h-auto w-full overflow-visible"
          aria-hidden="true"
        >
          <Connector d={M_OUT_OK} lit={rightLit} dashed={false} />
          <Connector d={M_OUT_BLOCKED} lit={false} dashed />
          {outPath(M_OUT_OK)}
          <Badge x={75} y={50} ok show={rightLit} pulse={pulse} />
          <Badge x={225} y={50} ok={false} show={idle || on === 2} />
        </svg>

        <div className="grid grid-cols-2">
          <Node
            title="LCP −75%"
            note={`${labels.after} ${labels.afterValue}`}
            tone="text-primary"
          />
          <Node
            title={labels.guesswork}
            note={labels.guessworkNote}
            tone="text-destructive"
          />
        </div>
      </div>
    </div>
  )
}
