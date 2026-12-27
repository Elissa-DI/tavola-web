import { useMemo, useState } from 'react'
import { ChartColumn, Table2 } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatCents } from '@/features/invoices/format'
import type { Invoice } from '@/features/invoices/interfaces'
import { dailyTotals, type DayTotal } from '../lib/daily'

const DAYS = 14

const shortDay = (d: Date) => d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
const longDay = (d: Date) =>
  d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })

const axisMoney = (cents: number, currency: string) =>
  new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    notation: cents >= 1_000_000 ? 'compact' : 'standard',
    maximumFractionDigits: 0,
  }).format(cents / 100)

interface Props {
  invoices: Invoice[]
  currency: string
  loading: boolean
  error: boolean
  onRetry: () => void
}

/** Paid invoices per day: one series, so one hue and no legend. */
export function RevenueCard({ invoices, currency, loading, error, onRetry }: Props) {
  const [asTable, setAsTable] = useState(false)
  const days = useMemo(() => dailyTotals(invoices, DAYS), [invoices])
  const total = days.reduce((sum, d) => sum + d.cents, 0)

  return (
    <Card className="flex flex-col lg:col-span-2">
      <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
        <div className="space-y-1">
          <CardTitle className="text-base">Revenue, last {DAYS} days</CardTitle>
          <CardDescription>
            {loading || error
              ? 'Paid invoices, by the day they were paid.'
              : `${formatCents(total, currency)} from paid invoices, by the day they were paid.`}
          </CardDescription>
        </div>
        {!loading && !error && total > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="shrink-0 text-muted-foreground"
            onClick={() => setAsTable((v) => !v)}
          >
            {asTable ? <ChartColumn className="h-4 w-4" /> : <Table2 className="h-4 w-4" />}
            {asTable ? 'Chart' : 'Table'}
          </Button>
        )}
      </CardHeader>
      <CardContent className="flex-1">
        {loading ? (
          <ChartSkeleton />
        ) : error ? (
          <div className="flex h-60 flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
            Couldn’t load revenue.
            <Button variant="outline" size="sm" onClick={onRetry}>
              Try again
            </Button>
          </div>
        ) : total === 0 ? (
          <div className="flex h-60 flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
            <span className="rounded-full bg-primary/10 p-3 text-primary">
              <ChartColumn className="h-6 w-6" />
            </span>
            No paid invoices in the last {DAYS} days.
          </div>
        ) : asTable ? (
          <div className="h-60 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Day</TableHead>
                  <TableHead className="text-right">Invoices</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...days].reverse().map((d) => (
                  <TableRow key={d.key}>
                    <TableCell>{longDay(d.date)}</TableCell>
                    <TableCell className="text-right tabular-nums">{d.count}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatCents(d.cents, currency)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={days} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="date"
                  tickFormatter={shortDay}
                  tickLine={false}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                  minTickGap={24}
                />
                <YAxis
                  tickFormatter={(v: number) => axisMoney(v, currency)}
                  tickLine={false}
                  axisLine={false}
                  tickCount={4}
                  width={60}
                  tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                />
                <Tooltip
                  cursor={{ fill: 'hsl(var(--muted))' }}
                  content={({ active, payload }) => {
                    const day = payload?.[0]?.payload as DayTotal | undefined
                    if (!active || !day) return null
                    return (
                      <div className="rounded-lg border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-md">
                        <p className="font-semibold">{formatCents(day.cents, currency)}</p>
                        <p className="text-xs text-muted-foreground">
                          {longDay(day.date)} · {day.count} {day.count === 1 ? 'invoice' : 'invoices'}
                        </p>
                      </div>
                    )
                  }}
                />
                <Bar
                  dataKey="cents"
                  name="Revenue"
                  fill="hsl(var(--chart-1))"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={24}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

const BARS = [35, 55, 40, 70, 50, 85, 60, 45, 75, 55, 90, 65, 50, 80]

function ChartSkeleton() {
  return (
    <div className="flex h-60 items-end gap-3 pt-4">
      {BARS.map((h, i) => (
        <Skeleton key={i} className="flex-1 rounded-b-none" style={{ height: `${h}%` }} />
      ))}
    </div>
  )
}
