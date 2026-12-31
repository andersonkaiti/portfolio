import {
  BinIcon,
  CheckIcon,
  EyeIcon,
  PencilIcon,
  ShieldIcon,
} from '@components/ui/icons'
import {
  IconBrandAppleFilled,
  IconBrandFacebookFilled,
  IconBrandGoogleFilled,
} from '@tabler/icons-react'
import { cn } from 'cn'
import { getTranslations } from 'next-intl/server'
import type { CSSProperties } from 'react'

const PROVIDERS = [
  { name: 'Apple', icon: IconBrandAppleFilled },
  { name: 'Google', icon: IconBrandGoogleFilled, active: true },
  { name: 'Facebook', icon: IconBrandFacebookFilled },
]

const ACTIONS = [EyeIcon, PencilIcon, BinIcon]

const ROLES = [
  { key: 'admin', grants: 3 },
  { key: 'editor', grants: 2, active: true },
  { key: 'viewer', grants: 1 },
] as const

export async function AuthFigure() {
  const t = await getTranslations('solutions.figures.auth')

  return (
    <div className="relative h-[330px] overflow-hidden px-6 md:px-10">
      <div className="relative mx-auto h-full max-w-sm text-[13px] leading-none lg:max-w-none lg:text-sm lg:leading-none">
        <i className="absolute top-[88px] right-27 left-44 h-px bg-foreground/20 lg:top-20 lg:right-35 lg:left-56" />
        <i className="absolute top-[88px] right-27 h-16 w-px bg-foreground/20 lg:top-20 lg:right-35" />
        <i
          className="fig-beam top-[87px] left-44 h-0.5 w-5 [--x:24px] lg:top-[79px] lg:left-56 lg:[--x:110px]"
          style={{ '--t': '.6s', '--d': '.3s' } as CSSProperties}
        />
        <i
          className="fig-beam top-[100px] right-27 h-5 w-0.5 [--y:36px] lg:top-[92px] lg:right-35"
          style={{ '--t': '.6s', '--d': '.95s' } as CSSProperties}
        />

        <div className="fig-surface absolute top-7 left-0 w-44 rounded-xl p-4 lg:top-10 lg:w-56 lg:p-5">
          <div className="text-muted-foreground">{t('signIn')}</div>
          <div className="mt-3.5 space-y-2">
            {PROVIDERS.map(({ name, icon: Icon, active }) => (
              <div
                className={cn(
                  'flex h-10 items-center gap-2.5 rounded-lg px-3 text-foreground',
                  active
                    ? 'bg-primary/12 shadow-[inset_0_0_0_1.5px_var(--primary)]'
                    : 'bg-foreground/6',
                )}
                key={name}
              >
                <Icon className="size-4.5" />
                {name}
              </div>
            ))}
          </div>
        </div>

        <span className="fig-raised absolute top-15 right-20 grid size-14 place-items-center rounded-2xl text-primary lg:top-[52px] lg:right-28">
          <ShieldIcon className="size-7" />
          <i
            className="fig-ping"
            style={{ '--d': '.75s', '--s': '1.4' } as CSSProperties}
          />
        </span>

        <div className="fig-raised absolute top-[150px] right-0 w-56 rounded-xl lg:top-36 lg:w-72">
          <div className="role-row text-muted-foreground">
            <span className="mr-auto">{t('role')}</span>
            {ACTIONS.map((Icon, index) => (
              <Icon className="size-4" key={index.toString()} />
            ))}
          </div>
          {ROLES.map((role) => {
            const active = 'active' in role

            return (
              <div
                className={cn(
                  'role-row border-t border-foreground/8',
                  active
                    ? 'bg-primary/8 text-foreground shadow-[inset_2px_0_0_var(--primary)]'
                    : 'text-muted-foreground',
                )}
                key={role.key}
              >
                <span className="mr-auto">{t(role.key)}</span>
                {ACTIONS.map((_, index) =>
                  index < role.grants ? (
                    <CheckIcon
                      className={cn('size-4', active && 'fig-hop text-primary')}
                      key={index.toString()}
                      style={
                        active
                          ? ({
                              '--d': `${1.3 + index * 0.15}s`,
                            } as CSSProperties)
                          : undefined
                      }
                    />
                  ) : (
                    <i
                      className="mx-1 h-px w-2 bg-foreground/30"
                      key={index.toString()}
                    />
                  ),
                )}
              </div>
            )
          })}
        </div>
      </div>
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-b from-transparent to-background to-95%" />
    </div>
  )
}
