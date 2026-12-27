import { useRef } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { AlertTriangle, Copy, Download, Printer, QrCode } from 'lucide-react'
import { toast } from 'sonner'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useCurrentVenue } from '@/store/store.hooks'
import type { Table } from '../interfaces'

interface TableQrDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  table: Table | null
}

/** Shows the scannable guest QR for a table/room, with copy / download / print. */
export function TableQrDialog({ open, onOpenChange, table }: TableQrDialogProps) {
  const venue = useCurrentVenue()
  const slug = venue?.slug
  const containerRef = useRef<HTMLDivElement>(null)

  const url =
    slug && table
      ? `${window.location.origin}/v/${slug}/t/${table.public_code}`
      : ''

  const getCanvas = () =>
    containerRef.current?.querySelector('canvas') as HTMLCanvasElement | null

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(url)
      toast.success('Link copied')
    } catch {
      toast.error('Could not copy the link')
    }
  }

  const downloadPng = () => {
    const canvas = getCanvas()
    if (!canvas || !table) return
    const link = document.createElement('a')
    link.href = canvas.toDataURL('image/png')
    link.download = `tavola-${table.public_code}.png`
    link.click()
  }

  const printQr = () => {
    const canvas = getCanvas()
    if (!canvas || !table) return
    const dataUrl = canvas.toDataURL('image/png')
    const win = window.open('', '_blank', 'width=480,height=640')
    if (!win) {
      toast.error('Allow pop-ups to print')
      return
    }
    win.document.write(`<!doctype html><html><head><title>${table.label}</title>
      <style>body{font-family:sans-serif;text-align:center;padding:40px}
      img{width:320px;height:320px}h1{font-size:20px;margin:16px 0 4px}
      p{color:#666;font-size:12px;word-break:break-all}</style></head>
      <body onload="window.print();window.close()">
      <img src="${dataUrl}" alt="QR" /><h1>${table.label}</h1><p>${url}</p>
      </body></html>`)
    win.document.close()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" /> {table ? table.label : 'Table'} QR
          </DialogTitle>
          <DialogDescription>
            Guests scan this to open the menu and order from this space.
          </DialogDescription>
        </DialogHeader>

        {!slug ? (
          <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-400">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            This venue has no slug yet, so a guest link can't be generated. Set the
            venue slug first, then reopen this dialog.
          </div>
        ) : (
          <div className="space-y-4">
            <div
              ref={containerRef}
              className="flex justify-center rounded-xl border border-border bg-white p-6"
            >
              <QRCodeCanvas value={url} size={240} level="M" includeMargin />
            </div>
            <div className="flex items-center gap-2">
              <Input readOnly value={url} className="font-mono text-xs" />
              <Button variant="outline" size="icon" aria-label="Copy link" onClick={copyUrl}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {slug && (
            <>
              <Button variant="outline" onClick={downloadPng}>
                <Download className="h-4 w-4" /> PNG
              </Button>
              <Button onClick={printQr}>
                <Printer className="h-4 w-4" /> Print
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
