import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Tag } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { getApiErrorMessage, statusOf } from '@/lib/api-error'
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'

import { useApplyPromotion } from '@/features/loyalty/hooks/use-loyalty'
import {
  applyPromotionSchema,
  type ApplyPromotionValues,
} from '@/features/invoices/schemas/invoices.schema'
import { formatCents } from '@/features/invoices/format'
import type { Invoice } from '@/features/invoices/interfaces'

const LOYALTY_OFF = 'Loyalty isn’t on your plan. Enable it in Subscription to apply promotions.'

export function ApplyPromotionDialog({
  invoice,
  open,
  onOpenChange,
}: {
  invoice: Invoice
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const apply = useApplyPromotion()
  const form = useForm<ApplyPromotionValues>({
    resolver: zodResolver(applyPromotionSchema),
    defaultValues: { code: '' },
  })

  useEffect(() => {
    if (open) form.reset({ code: '' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const onSubmit = (v: ApplyPromotionValues) => {
    apply.mutate(
      { invoiceId: invoice.id, code: v.code },
      {
        onSuccess: (res) => {
          toast.success(
            `Applied ${res.discount_name || 'promotion'} · −${formatCents(
              res.discount_cents,
              invoice.currency,
            )}`,
          )
          onOpenChange(false)
        },
        onError: (err) =>
          toast.error(
            statusOf(err) === 402
              ? LOYALTY_OFF
              : getApiErrorMessage(err, 'Could not apply this promotion'),
          ),
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Apply promotion</DialogTitle>
          <DialogDescription>
            Enter a promotion code to discount invoice {invoice.number}. The code must be
            active and meet its conditions.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Promotion code</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. SAVE10" autoComplete="off" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className='gap-2 sm:gap-0'>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={apply.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={apply.isPending}>
                <Tag />
                {apply.isPending ? 'Applying…' : 'Apply promotion'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
