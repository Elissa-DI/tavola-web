import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  Gift,
  Pause,
  Play,
  Plus,
  Settings2,
  Sparkles,
  Tag,
  UserPlus,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'

import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { DataTable } from '@/components/data-table'
import { useConfirm } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { getApiErrorMessage, statusOf } from '@/lib/api-error'
import { hasPermission } from '@/lib/access-control'
import { usePermissions } from '@/store/store.hooks'

import {
  useDeleteGuest,
  useDeleteProgram,
  useDeletePromotion,
  useGuests,
  usePrograms,
  usePromotions,
  useSetProgramActive,
} from '@/features/loyalty/hooks/use-loyalty'
import {
  guestColumns,
  programColumns,
  promotionColumns,
} from '@/features/loyalty/table/loyalty-columns'
import {
  GUEST_FILTERS,
  GUEST_SORTS,
  PROGRAM_FILTERS,
  PROGRAM_SORTS,
  PROMOTION_FILTERS,
  PROMOTION_SORTS,
} from '@/features/loyalty/table/loyalty-filters'
import {
  GuestFormDialog,
  ProgramFormDialog,
  PromotionFormDialog,
} from '@/features/loyalty/components/loyalty-dialogs'
import { GuestDetailSheet } from '@/features/loyalty/components/guest-detail-sheet'
import {
  useSubscription,
  useToggleFeature,
} from '@/features/subscription/hooks/use-subscription'
import { LoyaltySettingsForm } from '@/features/loyalty/components/loyalty-settings'
import type {
  Guest,
  LoyaltyProgram,
  Promotion,
} from '@/features/loyalty/interfaces'

const CURRENCY = 'USD'

export function LoyaltyScreen() {
  const perms = usePermissions()
  const canConfigure = hasPermission(perms, 'loyalty.configure')
  const confirm = useConfirm()

  // Two separate switches: the plan may not include loyalty (the API answers
  // 402), or the plan includes it and the venue has it turned off. In the second
  // case the API still lists data but refuses every change, so say so up front.
  const programsQuery = usePrograms()
  const notInPlan = statusOf(programsQuery.error) === 402
  const subscriptionQuery = useSubscription(hasPermission(perms, 'venue.view'))
  const turnedOff =
    !notInPlan &&
    subscriptionQuery.data?.features.find((f) => f.key === 'loyalty')?.enabled === false
  const canTurnOn = hasPermission(perms, 'venue.manage_modules')
  const toggleFeature = useToggleFeature()
  const gated = notInPlan || turnedOff

  const turnOn = () =>
    toggleFeature.mutate(
      { feature: 'loyalty', enabled: true },
      {
        onSuccess: () => toast.success('Loyalty is on'),
        onError: (err) => toast.error(getApiErrorMessage(err, 'Could not turn on loyalty')),
      },
    )

  const promotionsQuery = usePromotions(!gated)
  const guestsQuery = useGuests(undefined, !gated)

  const setActive = useSetProgramActive()
  const deleteProgram = useDeleteProgram()
  const deletePromotion = useDeletePromotion()
  const deleteGuest = useDeleteGuest()

  const [programDialog, setProgramDialog] = useState<{ open: boolean; row: LoyaltyProgram | null }>({
    open: false,
    row: null,
  })
  const [promoDialog, setPromoDialog] = useState<{ open: boolean; row: Promotion | null }>({
    open: false,
    row: null,
  })
  const [guestDialog, setGuestDialog] = useState<{ open: boolean; row: Guest | null }>({
    open: false,
    row: null,
  })
  const [detailId, setDetailId] = useState<string | undefined>()
  const [detailOpen, setDetailOpen] = useState(false)

  const programs = programsQuery.data ?? []
  const promotions = promotionsQuery.data ?? []
  const guests = guestsQuery.data ?? []

  // ── program actions ──
  const onToggleProgram = (p: LoyaltyProgram) =>
    setActive.mutate(
      { id: p.id, active: !p.active },
      {
        onSuccess: () => toast.success(p.active ? 'Program paused' : 'Program activated'),
        onError: (err) => toast.error(getApiErrorMessage(err, 'Could not update program')),
      },
    )

  const onDeleteProgram = async (p: LoyaltyProgram) => {
    if (
      !(await confirm({
        title: `Delete ${p.name}?`,
        description: 'This cannot be undone.',
        tone: 'destructive',
        confirmLabel: 'Delete',
      }))
    )
      return
    deleteProgram.mutate(p.id, {
      onSuccess: () => toast.success('Program deleted'),
      onError: (err) => toast.error(getApiErrorMessage(err, 'Could not delete program')),
    })
  }

  const onDeletePromotion = async (p: Promotion) => {
    if (
      !(await confirm({
        title: `Delete ${p.name}?`,
        description: 'This cannot be undone.',
        tone: 'destructive',
        confirmLabel: 'Delete',
      }))
    )
      return
    deletePromotion.mutate(p.id, {
      onSuccess: () => toast.success('Promotion deleted'),
      onError: (err) => toast.error(getApiErrorMessage(err, 'Could not delete promotion')),
    })
  }

  const onDeleteGuest = async (g: Guest) => {
    if (
      !(await confirm({
        title: `Delete ${g.name || 'this guest'}?`,
        description: 'This removes their profile and rewards. This cannot be undone.',
        tone: 'destructive',
        confirmLabel: 'Delete',
      }))
    )
      return
    deleteGuest.mutate(g.id, {
      onSuccess: () => toast.success('Guest deleted'),
      onError: (err) => toast.error(getApiErrorMessage(err, 'Could not delete guest')),
    })
  }

  const programCols = useMemo(
    () =>
      programColumns({
        canManage: canConfigure,
        onEdit: (row) => setProgramDialog({ open: true, row }),
        onToggle: onToggleProgram,
        onDelete: onDeleteProgram,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [canConfigure],
  )
  const promoCols = useMemo(
    () =>
      promotionColumns({
        canManage: canConfigure,
        currency: CURRENCY,
        onEdit: (row) => setPromoDialog({ open: true, row }),
        onDelete: onDeletePromotion,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [canConfigure],
  )
  const guestCols = useMemo(
    () =>
      guestColumns({
        canManage: canConfigure,
        currency: CURRENCY,
        onView: (g) => {
          setDetailId(g.id)
          setDetailOpen(true)
        },
        onEdit: (row) => setGuestDialog({ open: true, row }),
        onDelete: onDeleteGuest,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [canConfigure],
  )

  if (gated) {
    return (
      <div className="space-y-6">
        <PageHeader title="Loyalty" description="Programs, promotions, guests and rewards." />
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-20 text-center">
            <div className="rounded-full bg-primary/10 p-5 text-primary">
              <Sparkles className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">
                {notInPlan ? 'Loyalty isn’t in your plan' : 'Loyalty is turned off'}
              </h2>
              <p className="max-w-md text-sm text-muted-foreground">
                {notInPlan
                  ? 'Your current plan doesn’t include points programs, promotions and guest profiles.'
                  : canTurnOn
                    ? 'Turn it on to build points programs, promotions and guest profiles. Anything you set up before is still here.'
                    : 'Ask someone who manages this venue’s features to turn it on.'}
              </p>
            </div>
            {notInPlan ? (
              <Button asChild>
                <Link to="/subscription">
                  <Sparkles className="h-4 w-4" />
                  See your plan
                </Link>
              </Button>
            ) : (
              canTurnOn && (
                <Button onClick={turnOn} disabled={toggleFeature.isPending}>
                  <Sparkles className="h-4 w-4" />
                  {toggleFeature.isPending ? 'Turning on…' : 'Turn on loyalty'}
                </Button>
              )
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  const programStats = [
    { label: 'Programs', value: programs.length, icon: Sparkles, accent: 'primary' as const },
    {
      label: 'Active',
      value: programs.filter((p) => p.active).length,
      icon: Play,
      accent: 'emerald' as const,
    },
    {
      label: 'Paused',
      value: programs.filter((p) => !p.active).length,
      icon: Pause,
      accent: 'amber' as const,
    },
  ]
  const promoStats = [
    { label: 'Promotions', value: promotions.length, icon: Tag, accent: 'primary' as const },
    {
      label: 'Active',
      value: promotions.filter((p) => p.active).length,
      icon: Play,
      accent: 'emerald' as const,
    },
    {
      label: 'Auto-apply',
      value: promotions.filter((p) => p.auto_apply).length,
      icon: Sparkles,
      accent: 'sky' as const,
    },
  ]
  const guestStats = [
    { label: 'Guests', value: guests.length, icon: Users, accent: 'primary' as const },
    {
      label: 'VIPs',
      value: guests.filter((g) => g.stage === 'vip').length,
      icon: Sparkles,
      accent: 'champagne' as const,
    },
    {
      label: 'At risk',
      value: guests.filter((g) => g.stage === 'at_risk' || g.stage === 'churned').length,
      icon: Pause,
      accent: 'amber' as const,
    },
    {
      label: 'Points in circulation',
      value: guests.reduce((s, g) => s + g.points_balance, 0),
      icon: Gift,
      accent: 'emerald' as const,
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Loyalty" description="Programs, promotions, guests and rewards." />

      <Tabs defaultValue="programs" className="space-y-4">
        <TabsList className="flex-wrap">
          <TabsTrigger value="programs">
            <Sparkles className="mr-1.5 h-4 w-4" />
            Programs
          </TabsTrigger>
          <TabsTrigger value="promotions">
            <Tag className="mr-1.5 h-4 w-4" />
            Promotions
          </TabsTrigger>
          <TabsTrigger value="guests">
            <Users className="mr-1.5 h-4 w-4" />
            Guests
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Settings2 className="mr-1.5 h-4 w-4" />
            Settings
          </TabsTrigger>
        </TabsList>

        {/* Programs */}
        <TabsContent value="programs" className="space-y-4">
          <StatGrid stats={programStats} columns={3} loading={programsQuery.isLoading} />
          <DataTable
            columns={programCols}
            data={programs}
            loading={programsQuery.isLoading}
            searchColumn="name"
            searchPlaceholder="Search programs…"
            filters={PROGRAM_FILTERS}
            sorts={PROGRAM_SORTS}
            toolbar={
              canConfigure ? (
                <Button onClick={() => setProgramDialog({ open: true, row: null })}>
                  <Plus className="h-4 w-4" />
                  New program
                </Button>
              ) : undefined
            }
            emptyState={
              <Empty icon={<Sparkles className="h-7 w-7" />} title="No programs yet" />
            }
          />
        </TabsContent>

        {/* Promotions */}
        <TabsContent value="promotions" className="space-y-4">
          <StatGrid stats={promoStats} columns={3} loading={promotionsQuery.isLoading} />
          <DataTable
            columns={promoCols}
            data={promotions}
            loading={promotionsQuery.isLoading}
            searchColumn="name"
            searchPlaceholder="Search promotions…"
            filters={PROMOTION_FILTERS}
            sorts={PROMOTION_SORTS}
            toolbar={
              canConfigure ? (
                <Button onClick={() => setPromoDialog({ open: true, row: null })}>
                  <Plus className="h-4 w-4" />
                  New promotion
                </Button>
              ) : undefined
            }
            emptyState={<Empty icon={<Tag className="h-7 w-7" />} title="No promotions yet" />}
          />
        </TabsContent>

        {/* Guests */}
        <TabsContent value="guests" className="space-y-4">
          <StatGrid stats={guestStats} loading={guestsQuery.isLoading} />
          <DataTable
            columns={guestCols}
            data={guests}
            loading={guestsQuery.isLoading}
            searchColumn="name"
            searchPlaceholder="Search guests…"
            filters={GUEST_FILTERS}
            sorts={GUEST_SORTS}
            onRowClick={(g) => {
              setDetailId(g.id)
              setDetailOpen(true)
            }}
            toolbar={
              canConfigure ? (
                <Button onClick={() => setGuestDialog({ open: true, row: null })}>
                  <UserPlus className="h-4 w-4" />
                  Add guest
                </Button>
              ) : undefined
            }
            emptyState={<Empty icon={<Users className="h-7 w-7" />} title="No guests yet" />}
          />
        </TabsContent>

        {/* Settings */}
        <TabsContent value="settings">
          <LoyaltySettingsForm canManage={canConfigure} />
        </TabsContent>
      </Tabs>

      <ProgramFormDialog
        open={programDialog.open}
        onOpenChange={(o) => setProgramDialog((s) => ({ ...s, open: o }))}
        program={programDialog.row}
      />
      <PromotionFormDialog
        open={promoDialog.open}
        onOpenChange={(o) => setPromoDialog((s) => ({ ...s, open: o }))}
        promotion={promoDialog.row}
      />
      <GuestFormDialog
        open={guestDialog.open}
        onOpenChange={(o) => setGuestDialog((s) => ({ ...s, open: o }))}
        guest={guestDialog.row}
      />
      <GuestDetailSheet
        guestId={detailId}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        canManage={canConfigure}
        currency={CURRENCY}
      />
    </div>
  )
}

function Empty({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <div className="rounded-full bg-primary/10 p-4 text-primary">{icon}</div>
      <p className="font-medium">{title}</p>
    </div>
  )
}
