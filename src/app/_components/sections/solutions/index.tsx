import { IsoIcon, type IsoIconKind } from '@components/iso/iso-icon'
import { Reveal } from '@components/ui/reveal'
import {
  SectionHeader,
  SectionLabel,
  SectionTitle,
} from '@components/ui/section'
import { cn } from 'cn'
import { Layers, LayoutDashboard, type LucideIcon, Trophy } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

interface Item {
  key: string
  span: string
  icon?: LucideIcon
  figure?: IsoIconKind
  layout: 'plain' | 'stack' | 'side'
  large?: boolean
}

const ITEMS: Item[] = [
  {
    key: 's1',
    span: 'md:col-span-2 lg:col-span-4',
    icon: Layers,
    layout: 'plain',
    large: true,
  },
  {
    key: 's2',
    span: 'lg:col-span-2 lg:row-span-2',
    figure: 'tv',
    layout: 'stack',
  },
  { key: 's3', span: 'lg:col-span-2', icon: Trophy, layout: 'plain' },
  {
    key: 's4',
    span: 'lg:col-span-2',
    icon: LayoutDashboard,
    layout: 'plain',
  },
  { key: 's5', span: 'lg:col-span-3', figure: 'crates', layout: 'side' },
  { key: 's6', span: 'lg:col-span-3', figure: 'lock', layout: 'side' },
]

export async function SolutionsSection() {
  const t = await getTranslations('solutions')

  return (
    <section
      id="solutions"
      className="scroll-mt-[120px] space-y-8 py-14 md:space-y-10 md:py-20"
    >
      <div className="mx-auto w-full max-w-6xl px-6 md:px-10">
        <SectionHeader side="left">
          <SectionLabel aria-hidden="true">{t('title')}</SectionLabel>
          <SectionTitle className="sr-only">{t('title')}</SectionTitle>
        </SectionHeader>
      </div>

      <div className="border-y border-border/70">
        <div className="mx-auto grid max-w-6xl gap-px bg-border max-md:border-x max-md:border-border md:grid-cols-2 lg:grid-cols-6">
          {ITEMS.map(
            ({ key, span, icon: Icon, figure, layout, large }, index) => (
              <Reveal key={key} solid delay={(index % 3) * 80} className={span}>
                <div className="group ak-dotcell relative h-full overflow-hidden bg-background">
                  <div
                    className={cn(
                      'flex h-full p-8 transition-transform duration-500 ease-out group-hover:scale-[1.05] md:p-10',
                      layout === 'side'
                        ? 'flex-col gap-6 md:flex-row md:items-center md:justify-between'
                        : 'flex-col gap-4',
                      layout === 'stack' && 'justify-between',
                    )}
                  >
                    {layout === 'stack' && figure && (
                      <IsoIcon
                        kind={figure}
                        className="mx-auto w-full max-w-[260px] [&_svg]:h-auto [&_svg]:w-full"
                      />
                    )}
                    <div className="flex min-w-0 flex-1 flex-col gap-5">
                      {Icon && (
                        <span className="grid size-10 place-items-center border border-border bg-background text-primary">
                          <Icon aria-hidden="true" className="size-[18px]" />
                        </span>
                      )}
                      <div className="space-y-2.5">
                        <h3
                          className={cn(
                            'leading-[1.15]',
                            large
                              ? 'text-[clamp(24px,2.6vw,32px)]'
                              : 'text-[clamp(19px,1.8vw,22px)]',
                          )}
                        >
                          {t(`${key}.title`)}
                        </h3>
                        <p className="max-w-[32em] text-body">
                          {t(`${key}.desc`)}
                        </p>
                      </div>
                    </div>
                    {layout === 'side' && figure && (
                      <IsoIcon
                        kind={figure}
                        className="w-[200px] shrink-0 self-center [&_svg]:h-auto [&_svg]:w-full"
                      />
                    )}
                  </div>
                </div>
              </Reveal>
            ),
          )}
        </div>
      </div>
    </section>
  )
}
