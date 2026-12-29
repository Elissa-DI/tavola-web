import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useFieldArray, useForm } from 'react-hook-form'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import { getApiErrorMessage } from '@/lib/api-error'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import {
  useCreateGuest,
  useCreateProgram,
  useCreatePromotion,
  useProgram,
  useUpdateGuest,
  useUpdateProgram,
  useUpdatePromotion,
} from '@/features/loyalty/hooks/use-loyalty'
import {
  guestSchema,
  programSchema,
  promotionSchema,
  type GuestValues,
  type ProgramValues,
  type PromotionValues,
} from '@/features/loyalty/schemas/loyalty.schema'
import { centsToInput, toCents } from '@/features/loyalty/format'
import {
  INERT_PROGRAM_TYPES,
  type BirthdayConfig,
  type Guest,
  type LoyaltyProgram,
  type PointsConfig,
  type Promotion,
  type StampConfig,
  type TierConfig,
} from '@/features/loyalty/interfaces'

const PROGRAM_TYPES: { value: ProgramValues['type']; label: string }[] = [
  { value: 'points', label: 'Points' },
  { value: 'stamp', label: 'Stamp card' },
  { value: 'tier', label: 'Tiers' },
  { value: 'birthday', label: 'Birthday reward' },
  { value: 'welcome', label: 'Welcome treat — recorded only, no automatic reward yet' },
  { value: 'referral', label: 'Referral — recorded only, no automatic reward yet' },
  { value: 'happy_hour', label: 'Happy hour — recorded only, no automatic reward yet' },
  { value: 'occasion', label: 'Occasion — recorded only, no automatic reward yet' },
]

const EMPTY_PROGRAM: ProgramValues = {
  type: 'points',
  name: '',
  description: '',
  active: true,
  earn_basis: 'spend',
  points_per_unit: '',
  unit: '',
  redeem_points: '',
  redeem_value: '',
  stamp_threshold: '',
  stamp_reward_description: '',
  stamp_reward_value: '',
  tier_basis: 'spend',
  tier_period_days: '',
  tiers: [],
  birthday_reward_description: '',
  birthday_reward_value: '',
}

/** Build form values from a persisted program + its typed config. */
function programToValues(p: LoyaltyProgram): ProgramValues {
  const v: ProgramValues = {
    ...EMPTY_PROGRAM,
    type: p.type,
    name: p.name,
    description: p.description ?? '',
    active: p.active,
  }
  const cfg = (p.config ?? {}) as Partial<
    PointsConfig & StampConfig & TierConfig & BirthdayConfig
  >
  if (p.type === 'points') {
    v.earn_basis = cfg.earn_basis === 'visit' ? 'visit' : 'spend'
    v.points_per_unit = cfg.points_per_unit ? String(cfg.points_per_unit) : ''
    v.unit = cfg.unit_cents ? centsToInput(cfg.unit_cents) : ''
    v.redeem_points = cfg.redeem_points ? String(cfg.redeem_points) : ''
    v.redeem_value = cfg.redeem_value_cents ? centsToInput(cfg.redeem_value_cents) : ''
  } else if (p.type === 'stamp') {
    v.stamp_threshold = cfg.threshold ? String(cfg.threshold) : ''
    v.stamp_reward_description = cfg.reward_description ?? ''
    v.stamp_reward_value = cfg.reward_value_cents ? centsToInput(cfg.reward_value_cents) : ''
  } else if (p.type === 'tier') {
    v.tier_basis = cfg.basis === 'visits' ? 'visits' : 'spend'
    v.tier_period_days = cfg.period_days ? String(cfg.period_days) : ''
    v.tiers = (cfg.tiers ?? []).map((t) => ({
      name: t.name,
      min:
        cfg.basis === 'visits'
          ? String(t.min_visits ?? 0)
          : centsToInput(t.min_cents ?? 0) || '0',
      discount_percent: t.discount_bps ? String(t.discount_bps / 100) : '0',
    }))
  } else if (p.type === 'birthday') {
    v.birthday_reward_description = cfg.reward_description ?? ''
    v.birthday_reward_value = cfg.reward_value_cents ? centsToInput(cfg.reward_value_cents) : ''
  }
  return v
}

/** Build the API config object for the chosen type (undefined for inert types). */
function valuesToConfig(v: ProgramValues): unknown {
  switch (v.type) {
    case 'points':
      return {
        earn_basis: v.earn_basis,
        points_per_unit: Number(v.points_per_unit || 0),
        unit_cents: toCents(v.unit),
        redeem_points: Number(v.redeem_points || 0),
        redeem_value_cents: toCents(v.redeem_value),
      }
    case 'stamp':
      return {
        threshold: Number(v.stamp_threshold || 0),
        reward_description: v.stamp_reward_description || '',
        reward_value_cents: toCents(v.stamp_reward_value),
      }
    case 'tier':
      return {
        basis: v.tier_basis,
        period_days: Number(v.tier_period_days || 0),
        tiers: [...v.tiers]
          .map((t) => ({
            name: t.name,
            min_cents: v.tier_basis === 'spend' ? toCents(t.min) : 0,
            min_visits: v.tier_basis === 'visits' ? Number(t.min || 0) : 0,
            discount_bps: Math.round(Number(t.discount_percent || 0) * 100),
          }))
          .sort((a, b) =>
            v.tier_basis === 'visits' ? a.min_visits - b.min_visits : a.min_cents - b.min_cents,
          ),
      }
    case 'birthday':
      return {
        reward_description: v.birthday_reward_description || '',
        reward_value_cents: toCents(v.birthday_reward_value),
      }
    default:
      return undefined
  }
}

// ── Program ──────────────────────────────────────────────────────────────────
export function ProgramFormDialog({
  open,
  onOpenChange,
  program,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  program: LoyaltyProgram | null
}) {
  const create = useCreateProgram()
  const update = useUpdateProgram()
  const editing = !!program

  // Load fresh program data when editing so the form starts from the source of truth.
  const fresh = useProgram(program?.id, open && editing)

  const form = useForm<ProgramValues>({
    resolver: zodResolver(programSchema),
    defaultValues: EMPTY_PROGRAM,
  })
  const tiers = useFieldArray({ control: form.control, name: 'tiers' })

  useEffect(() => {
    if (!open) return
    if (editing) {
      if (fresh.data) form.reset(programToValues(fresh.data))
    } else {
      form.reset(EMPTY_PROGRAM)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, program?.id, fresh.data])

  const type = form.watch('type')
  const tierBasis = form.watch('tier_basis')
  const loadingFresh = editing && fresh.isLoading

  const onSubmit = (v: ProgramValues) => {
    const body = {
      type: v.type,
      name: v.name,
      description: v.description || undefined,
      active: v.active,
      config: valuesToConfig(v),
    }

    const onDone = {
      onSuccess: () => {
        toast.success(editing ? 'Program updated' : 'Program created')
        onOpenChange(false)
      },
      onError: (err: unknown) =>
        toast.error(getApiErrorMessage(err, 'Could not save the program')),
    }

    if (editing && program) update.mutate({ id: program.id, body }, onDone)
    else create.mutate(body, onDone)
  }

  const pending = create.isPending || update.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editing ? 'Edit program' : 'New program'}</DialogTitle>
          <DialogDescription>
            Configure how guests earn and redeem with this program.
          </DialogDescription>
        </DialogHeader>
        {loadingFresh ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        ) : (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={(next) => {
                      field.onChange(next)
                      // Rows are validated for every type, so only tiers keep any.
                      tiers.replace(
                        next === 'tier' ? [{ name: '', min: '', discount_percent: '' }] : [],
                      )
                    }}
                    disabled={editing}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {PROGRAM_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. House rewards" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (optional)</FormLabel>
                  <FormControl>
                    <Textarea rows={2} placeholder="e.g. One point for every dollar spent" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {type === 'points' && (
              <div className="space-y-4 rounded-md border border-border p-3">
                <p className="text-xs font-semibold uppercase text-muted-foreground">
                  Points rules
                </p>
                <FormField
                  control={form.control}
                  name="earn_basis"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Earn basis</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="spend">Per amount spent</SelectItem>
                          <SelectItem value="visit">Per paid visit</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="points_per_unit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Points earned</FormLabel>
                        <FormControl>
                          <Input inputMode="numeric" placeholder="1" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="unit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Per amount</FormLabel>
                        <FormControl>
                          <Input inputMode="decimal" placeholder="1.00" {...field} />
                        </FormControl>
                        <FormDescription>Spend basis only</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="redeem_points"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Redeem points</FormLabel>
                        <FormControl>
                          <Input inputMode="numeric" placeholder="100" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="redeem_value"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Redeem value</FormLabel>
                        <FormControl>
                          <Input inputMode="decimal" placeholder="5.00" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            {type === 'stamp' && (
              <div className="space-y-4 rounded-md border border-border p-3">
                <p className="text-xs font-semibold uppercase text-muted-foreground">
                  Stamp card rules
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="stamp_threshold"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Stamps needed</FormLabel>
                        <FormControl>
                          <Input inputMode="numeric" placeholder="10" {...field} />
                        </FormControl>
                        <FormDescription>Qualifying visits to earn the reward</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="stamp_reward_value"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Reward value</FormLabel>
                        <FormControl>
                          <Input inputMode="decimal" placeholder="0.00" {...field} />
                        </FormControl>
                        <FormDescription>Optional credit on completion</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="stamp_reward_description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reward</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Free coffee" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {type === 'tier' && (
              <div className="space-y-4 rounded-md border border-border p-3">
                <p className="text-xs font-semibold uppercase text-muted-foreground">
                  Tier rules
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="tier_basis"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Basis</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="spend">Spend</SelectItem>
                            <SelectItem value="visits">Visits</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="tier_period_days"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Window (days)</FormLabel>
                        <FormControl>
                          <Input inputMode="numeric" placeholder="0 = lifetime" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium leading-none">Tiers</p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        tiers.append({ name: '', min: '', discount_percent: '' })
                      }
                    >
                      <Plus className="h-4 w-4" />
                      Add tier
                    </Button>
                  </div>
                  {tiers.fields.length === 0 && (
                    <p className="text-sm text-muted-foreground">Add at least one tier.</p>
                  )}
                  {tiers.fields.map((row, i) => (
                    <div key={row.id} className="flex items-end gap-2">
                      <FormField
                        control={form.control}
                        name={`tiers.${i}.name`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel className="text-xs">Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Silver" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`tiers.${i}.min`}
                        render={({ field }) => (
                          <FormItem className="w-24">
                            <FormLabel className="text-xs">
                              {tierBasis === 'visits' ? 'Min visits' : 'Min spend'}
                            </FormLabel>
                            <FormControl>
                              <Input inputMode="decimal" placeholder="0" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`tiers.${i}.discount_percent`}
                        render={({ field }) => (
                          <FormItem className="w-20">
                            <FormLabel className="text-xs">Disc %</FormLabel>
                            <FormControl>
                              <Input inputMode="decimal" placeholder="5" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Remove tier"
                        onClick={() => tiers.remove(i)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                  {form.formState.errors.tiers?.message && (
                    <p className="text-sm font-medium text-destructive">
                      {form.formState.errors.tiers.message}
                    </p>
                  )}
                </div>
              </div>
            )}

            {type === 'birthday' && (
              <div className="space-y-4 rounded-md border border-border p-3">
                <p className="text-xs font-semibold uppercase text-muted-foreground">
                  Birthday reward
                </p>
                <FormField
                  control={form.control}
                  name="birthday_reward_description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reward</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Free dessert" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="birthday_reward_value"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reward value (optional)</FormLabel>
                      <FormControl>
                        <Input inputMode="decimal" placeholder="0.00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {INERT_PROGRAM_TYPES.includes(type) && (
              <div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-300">
                This program type is <strong>recorded only</strong> — the backend does not
                issue an automatic reward for it yet. Guests and staff can reference it, but no
                points, stamps or discounts are granted.
              </div>
            )}

            <FormField
              control={form.control}
              name="active"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-md border border-border p-3">
                  <div>
                    <FormLabel>Active</FormLabel>
                    <FormDescription>Live and earning for guests.</FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />

            <DialogFooter className='gap-2 sm:gap-0'>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? 'Saving…' : editing ? 'Save program' : 'Create program'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
        )}
      </DialogContent>
    </Dialog>
  )
}

// ── Promotion ────────────────────────────────────────────────────────────────
export function PromotionFormDialog({
  open,
  onOpenChange,
  promotion,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  promotion: Promotion | null
}) {
  const create = useCreatePromotion()
  const update = useUpdatePromotion()
  const editing = !!promotion

  const form = useForm<PromotionValues>({
    resolver: zodResolver(promotionSchema),
    defaultValues: {
      name: '',
      code: '',
      kind: 'percent',
      percent: '',
      amount: '',
      min_spend: '',
      max_discount: '',
      active: true,
      auto_apply: false,
      usage_limit: '',
      per_guest_limit: '',
    },
  })

  useEffect(() => {
    if (!open) return
    if (promotion) {
      form.reset({
        name: promotion.name,
        code: promotion.code ?? '',
        kind: promotion.kind,
        percent: promotion.percent_bps ? String(promotion.percent_bps / 100) : '',
        amount: centsToInput(promotion.amount_cents),
        min_spend: centsToInput(promotion.min_spend_cents),
        max_discount: centsToInput(promotion.max_discount_cents),
        active: promotion.active,
        auto_apply: promotion.auto_apply,
        usage_limit: promotion.usage_limit ? String(promotion.usage_limit) : '',
        per_guest_limit: promotion.per_guest_limit ? String(promotion.per_guest_limit) : '',
      })
    } else {
      form.reset({
        name: '',
        code: '',
        kind: 'percent',
        percent: '',
        amount: '',
        min_spend: '',
        max_discount: '',
        active: true,
        auto_apply: false,
        usage_limit: '',
        per_guest_limit: '',
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, promotion?.id])

  const kind = form.watch('kind')

  const onSubmit = (v: PromotionValues) => {
    const body = {
      name: v.name,
      code: v.code || undefined,
      kind: v.kind,
      percent_bps: v.kind === 'percent' ? Math.round(Number(v.percent || 0) * 100) : 0,
      amount_cents: v.kind === 'amount' ? toCents(v.amount) : 0,
      min_spend_cents: toCents(v.min_spend),
      max_discount_cents: toCents(v.max_discount),
      active: v.active,
      auto_apply: v.auto_apply,
      usage_limit: Number(v.usage_limit || 0),
      per_guest_limit: Number(v.per_guest_limit || 0),
    }
    const onDone = {
      onSuccess: () => {
        toast.success(editing ? 'Promotion updated' : 'Promotion created')
        onOpenChange(false)
      },
      onError: (err: unknown) =>
        toast.error(getApiErrorMessage(err, 'Could not save the promotion')),
    }
    if (editing && promotion) update.mutate({ id: promotion.id, body }, onDone)
    else create.mutate(body, onDone)
  }

  const pending = create.isPending || update.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editing ? 'Edit promotion' : 'New promotion'}</DialogTitle>
          <DialogDescription>
            A discount applied to an invoice subtotal. Leave the code blank for an
            automatic promotion.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Lunch 10% off" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Code (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. SAVE10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="kind"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Kind</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="percent">Percent off</SelectItem>
                        <SelectItem value="amount">Fixed amount</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              {kind === 'percent' ? (
                <FormField
                  control={form.control}
                  name="percent"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Percent %</FormLabel>
                      <FormControl>
                        <Input inputMode="decimal" placeholder="10" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : (
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Amount</FormLabel>
                      <FormControl>
                        <Input inputMode="decimal" placeholder="5.00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              <FormField
                control={form.control}
                name="min_spend"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Min spend</FormLabel>
                    <FormControl>
                      <Input inputMode="decimal" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {kind === 'percent' && (
                <FormField
                  control={form.control}
                  name="max_discount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Max discount</FormLabel>
                      <FormControl>
                        <Input inputMode="decimal" placeholder="0.00" {...field} />
                      </FormControl>
                      <FormDescription>0 = uncapped</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="usage_limit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total uses</FormLabel>
                    <FormControl>
                      <Input inputMode="numeric" placeholder="0 = unlimited" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="per_guest_limit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Per guest</FormLabel>
                    <FormControl>
                      <Input inputMode="numeric" placeholder="0 = unlimited" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex flex-wrap gap-4">
              <FormField
                control={form.control}
                name="active"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2">
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="!mt-0">Active</FormLabel>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="auto_apply"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2">
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="!mt-0">Auto-apply</FormLabel>
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter className='gap-2 sm:gap-0'>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? 'Saving…' : editing ? 'Save promotion' : 'Create promotion'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

// ── Guest ──────────────────────────────────────────────────────────────────
export function GuestFormDialog({
  open,
  onOpenChange,
  guest,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  guest: Guest | null
}) {
  const create = useCreateGuest()
  const update = useUpdateGuest()
  const editing = !!guest

  const form = useForm<GuestValues>({
    resolver: zodResolver(guestSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      birthday: '',
      email_opt_in: false,
      sms_opt_in: false,
    },
  })

  useEffect(() => {
    if (!open) return
    if (guest) {
      form.reset({
        name: guest.name ?? '',
        email: guest.email ?? '',
        phone: guest.phone ?? '',
        birthday: guest.birthday ? guest.birthday.slice(0, 10) : '',
        email_opt_in: guest.email_opt_in,
        sms_opt_in: guest.sms_opt_in,
      })
    } else {
      form.reset({
        name: '',
        email: '',
        phone: '',
        birthday: '',
        email_opt_in: false,
        sms_opt_in: false,
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, guest?.id])

  const onSubmit = (v: GuestValues) => {
    const body = {
      name: v.name || undefined,
      email: v.email || undefined,
      phone: v.phone || undefined,
      birthday: v.birthday || undefined,
      email_opt_in: v.email_opt_in,
      sms_opt_in: v.sms_opt_in,
    }
    const onDone = {
      onSuccess: () => {
        toast.success(editing ? 'Guest updated' : 'Guest added')
        onOpenChange(false)
      },
      onError: (err: unknown) =>
        toast.error(getApiErrorMessage(err, 'Could not save the guest')),
    }
    if (editing && guest) update.mutate({ id: guest.id, body }, onDone)
    else create.mutate(body, onDone)
  }

  const pending = create.isPending || update.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editing ? 'Edit guest' : 'Add guest'}</DialogTitle>
          <DialogDescription>
            Capture a guest on explicit opt-in. Guests are never shared across venues.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Amina Uwase" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="e.g. amina@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl>
                      <Input type="tel" placeholder="e.g. +250 788 123 456" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="birthday"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Birthday (optional)</FormLabel>
                  <FormControl>
                    <Input type="date" placeholder="YYYY-MM-DD" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex flex-wrap gap-4">
              <FormField
                control={form.control}
                name="email_opt_in"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2">
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="!mt-0">Email opt-in</FormLabel>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="sms_opt_in"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2">
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="!mt-0">SMS opt-in</FormLabel>
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter className='gap-2 sm:gap-0'>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? 'Saving…' : editing ? 'Save guest' : 'Add guest'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
