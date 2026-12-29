import {
  Coins,
  CreditCard,
  Globe,
  Languages,
  LifeBuoy,
  Lock,
  type LucideIcon,
  Mail,
  Megaphone,
  Pencil,
  Rocket,
  ShieldCheck,
  Timer,
  Trash2,
} from 'lucide-react'
import { type ReactNode, useState } from 'react'

import { useConfirm } from '@/components/confirm-dialog'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorState } from '@/features/platform/components/shared/screen-state'
import { useSettings, useUpdateSettings } from '@/features/platform/hooks/use-console'
import type { SettingsView } from '@/features/platform/interfaces/console'
import { run } from '@/features/platform/lib/run'
import { SettingsDialog, type SettingsGroup } from './settings-dialog'
import { toBody, toForm } from './settings-form'

const BRAND: SettingsGroup = {
  title: 'Email branding',
  description: 'Used in every email Tavola sends. Leave a field blank to use its default.',
  fields: [
    { name: 'brand_name', label: 'Brand name', placeholder: 'Tavola' },
    { name: 'brand_tagline', label: 'Tagline', placeholder: 'No tagline' },
    { name: 'brand_website', label: 'Website', placeholder: 'https://example.com', type: 'url' },
    {
      name: 'support_email',
      label: 'Support email',
      placeholder: 'support@example.com',
      type: 'email',
      description: 'Also shown to staff of a suspended venue when they try to sign in.',
    },
  ],
}

const SIGN_IN: SettingsGroup = {
  title: 'Sign-in protection',
  description: 'Covers venue users and platform admins. Leave a field blank to use its default.',
  fields: [
    {
      name: 'lockout_threshold',
      label: 'Lock after this many wrong passwords',
      numeric: true,
      description: 'From 3 to 20.',
    },
    {
      name: 'lockout_minutes',
      label: 'Lock for this many minutes',
      numeric: true,
      description: 'From 1 to 1440 (one day).',
    },
  ],
}

const NOTICE: SettingsGroup = {
  title: 'Notice to venues',
  description: 'Shown at the top of every page to signed-in venue users within five minutes.',
  fields: [
    {
      name: 'maintenance_message',
      label: 'Message',
      placeholder: 'Tavola will be down for maintenance on Sunday from 02:00 to 03:00.',
      max: 300,
    },
  ],
}

/** Kept in step with "Platform settings" in the backend's PERFECTIONISM file. */
const LATER: { icon: LucideIcon; label: string }[] = [
  { icon: CreditCard, label: 'Payment provider for plans' },
  { icon: Coins, label: 'Default currency for new venues' },
  { icon: Languages, label: 'Languages for emails and guests' },
  { icon: Timer, label: 'How long old records are kept' },
]

export function SettingsScreen() {
  const query = useSettings()
  const view = query.data
  const values = view?.values
  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="These apply to all of Tavola, for every venue." />
      {query.isError && !view ? (
        <ErrorState
          title="Could not load the settings"
          error={query.error}
          onRetry={() => void query.refetch()}
        />
      ) : (
        <>
          <StatGrid
            loading={!view}
            columns={3}
            stats={[
              {
                label: 'Changed from default',
                value: `${view?.overridden.length ?? 0} of ${Object.keys(values ?? {}).length}`,
                icon: Pencil,
              },
              {
                label: 'Sign-in lock',
                value: `${values?.lockout_minutes ?? 0} min`,
                icon: Lock,
                accent: 'amber',
                hint: `After ${values?.lockout_threshold ?? 0} wrong passwords`,
              },
              {
                label: 'Notice to venues',
                value: values?.maintenance_message ? 'Showing' : 'Off',
                icon: Megaphone,
                accent: values?.maintenance_message ? 'rose' : 'sky',
              },
            ]}
          />
          {view ? (
            <Groups view={view} />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              <Skeleton className="h-72 rounded-xl" />
              <Skeleton className="h-72 rounded-xl" />
            </div>
          )}
          <ComingLater />
        </>
      )}
    </div>
  )
}

function Groups({ view }: { view: SettingsView }) {
  const [group, setGroup] = useState<SettingsGroup>(BRAND)
  const [open, setOpen] = useState(false)
  const confirm = useConfirm()
  const update = useUpdateSettings()
  const { values } = view

  const edit = (next: SettingsGroup) => () => {
    setGroup(next)
    setOpen(true)
  }

  const removeNotice = async () => {
    const ok = await confirm({
      title: 'Take the notice down?',
      description: 'Venues stop seeing it within five minutes.',
      confirmLabel: 'Take it down',
      tone: 'destructive',
    })
    if (!ok) return
    await run(
      update.mutateAsync(toBody({ ...toForm(view), maintenance_message: '' })),
      'Notice taken down',
      'Could not take the notice down',
    )
  }

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          icon={Mail}
          title={BRAND.title}
          description="How Tavola signs every email."
          actions={
            <Button variant="outline" size="sm" onClick={edit(BRAND)}>
              <Pencil /> Edit
            </Button>
          }
        >
          {/* The top and bottom of an email, as people receive it. */}
          <div className="overflow-hidden rounded-lg border">
            <div className="bg-primary px-4 py-4 text-primary-foreground">
              <p className="break-words font-display text-lg font-semibold">{values.brand_name}</p>
              {values.brand_tagline && (
                <p className="break-words text-sm opacity-80">{values.brand_tagline}</p>
              )}
            </div>
            <dl className="space-y-3 p-4 text-sm">
              <Row icon={Globe} label="Website" value={values.brand_website} />
              <Row icon={LifeBuoy} label="Support" value={values.support_email} />
            </dl>
          </div>
        </Panel>

        <div className="grid content-start gap-4">
          <Panel
            icon={ShieldCheck}
            title={SIGN_IN.title}
            description="Stops people from guessing passwords."
            actions={
              <Button variant="outline" size="sm" onClick={edit(SIGN_IN)}>
                <Pencil /> Edit
              </Button>
            }
          >
            <p>
              After <strong>{values.lockout_threshold} wrong passwords</strong>, an account is
              locked for <strong>{values.lockout_minutes} minutes</strong>.
            </p>
          </Panel>

          <Panel
            icon={Megaphone}
            title={NOTICE.title}
            description="For maintenance or news every venue must see."
            actions={
              <>
                {values.maintenance_message && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    disabled={update.isPending}
                    onClick={() => void removeNotice()}
                  >
                    <Trash2 /> Take down
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={edit(NOTICE)}>
                  <Pencil /> {values.maintenance_message ? 'Edit' : 'Write a notice'}
                </Button>
              </>
            }
          >
            {values.maintenance_message ? (
              <p className="flex items-start gap-3 rounded-lg bg-amber-500/15 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
                <Megaphone className="mt-0.5 size-4 shrink-0" />
                <span className="min-w-0 break-words">{values.maintenance_message}</span>
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">No notice is showing.</p>
            )}
          </Panel>
        </div>
      </div>
      <SettingsDialog view={view} group={group} open={open} onOpenChange={setOpen} />
    </>
  )
}

function Panel({
  icon: Icon,
  title,
  description,
  actions,
  children,
}: {
  icon: LucideIcon
  title: string
  description: string
  actions: ReactNode
  children: ReactNode
}) {
  return (
    <section className="space-y-4 rounded-xl border bg-card p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-5" />
          </span>
          <div className="min-w-0">
            <h2 className="font-semibold">{title}</h2>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
        <div className="flex gap-2">{actions}</div>
      </header>
      {children}
    </section>
  )
}

function Row({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="size-4 shrink-0 text-muted-foreground" />
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="ml-auto min-w-0 truncate font-medium">{value || 'Not set'}</dd>
    </div>
  )
}

function ComingLater() {
  return (
    <aside
      aria-label="Coming later"
      className="flex flex-col gap-4 rounded-xl border border-dashed bg-muted/40 p-5 lg:flex-row lg:items-center"
    >
      <div className="flex items-start gap-3 lg:max-w-xs">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-champagne text-champagne-foreground">
          <Rocket className="size-5" />
        </span>
        <div>
          <h2 className="font-semibold">Coming later</h2>
          <p className="text-sm text-muted-foreground">These will be managed here too.</p>
        </div>
      </div>
      <ul className="grid flex-1 gap-2 text-sm sm:grid-cols-2">
        {LATER.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2.5">
            <Icon className="size-4 shrink-0 text-muted-foreground" /> {label}
          </li>
        ))}
      </ul>
    </aside>
  )
}
