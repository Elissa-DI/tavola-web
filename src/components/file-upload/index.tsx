import { useEffect, useId, useRef, useState } from 'react'
import {
  FileText,
  ImageIcon,
  ImagePlus,
  ImageUp,
  Paperclip,
  RefreshCw,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { isImageFile, prettySize, selectFiles } from './file-rules'

const IMAGE_TYPES = 'image/jpeg,image/png,image/webp'

export interface FileUploadProps {
  /** Controlled list of picked files. */
  value: File[]
  /** Called with the next list whenever files are added, replaced or removed. */
  onChange: (files: File[]) => void

  /**
   * `dropzone`: a big drop area with a file list. `compact`: an inline button
   * with a file list. `image`: one picture with preview, replace and remove.
   */
  variant?: 'dropzone' | 'compact' | 'image'
  /** Accepted types (input `accept` syntax), e.g. `'image/*,application/pdf'`. */
  accept?: string
  /** Max size per file, in MB. */
  maxSizeMb?: number
  /** Max number of files held at once (multi-file only). */
  maxFiles?: number
  /** Hold several files. Off: picking again replaces the file. */
  multiple?: boolean
  disabled?: boolean

  /** `image` only: the picture already saved, shown until a new one is picked. */
  currentUrl?: string
  /** `image` only: called when the saved picture is removed. */
  onRemoveCurrent?: () => void

  /** 0 to 100 while the caller uploads; null or undefined when idle. */
  progress?: number | null
  /** An error from the caller, e.g. a failed upload. */
  error?: string | null

  /** Field label above the control (omit to hide). */
  label?: string
  /** Main call-to-action text. */
  title?: string
  /** Helper line (file type and size guidance). */
  hint?: string
  /** Icon shown in the control. */
  icon?: React.ReactNode
  /** Show the selected files below the control. */
  showFileList?: boolean

  className?: string
  /** Extra classes for the drop area: control height, width and padding here. */
  dropzoneClassName?: string
  /** Called when a file is turned down (too large, wrong type, duplicate). */
  onReject?: (reason: string) => void
}

/** An object URL for a picked image, released when it is no longer shown. */
function usePreview(file: File | undefined): string | undefined {
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    if (!file || !isImageFile(file)) {
      setUrl(undefined)
      return
    }
    const next = URL.createObjectURL(file)
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [file])
  return url
}

function ProgressBar({ value, className }: { value: number; className?: string }) {
  const percent = Math.min(100, Math.max(0, Math.round(value)))
  return (
    <div className={cn('space-y-1', className)}>
      <div className="flex justify-between text-xs font-medium">
        <span>{percent < 100 ? 'Uploading' : 'Finishing'}</span>
        <span className="tabular-nums">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label="Upload progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-200 motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}

function FileRow({
  file,
  locked,
  onRemove,
}: {
  file: File
  locked: boolean
  onRemove: () => void
}) {
  const preview = usePreview(file)
  return (
    <li className="flex items-center gap-3 rounded-lg border bg-card px-3 py-2 text-sm">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-muted-foreground">
        {preview ? (
          <img src={preview} alt="" className="h-full w-full object-cover" />
        ) : isImageFile(file) ? (
          <ImageIcon className="h-4 w-4" />
        ) : (
          <FileText className="h-4 w-4" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium text-foreground">{file.name}</span>
        <span className="block text-xs text-muted-foreground">{prettySize(file.size)}</span>
      </span>
      {!locked && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onRemove}
          aria-label={`Remove ${file.name}`}
          className="text-muted-foreground hover:text-destructive"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </li>
  )
}

/**
 * The one file picker of the app. It holds the picked files and checks them; the
 * caller uploads them and may report `progress` and `error` back. Works by click,
 * keyboard and drag-and-drop. The server decides what a file really is.
 */
export function FileUpload({
  value,
  onChange,
  variant = 'dropzone',
  accept = variant === 'image' ? IMAGE_TYPES : `${IMAGE_TYPES},application/pdf`,
  maxSizeMb = variant === 'image' ? 5 : 10,
  maxFiles = 10,
  multiple = variant !== 'image',
  disabled = false,
  currentUrl,
  onRemoveCurrent,
  progress,
  error,
  label,
  title,
  hint,
  icon,
  showFileList = true,
  className,
  dropzoneClassName,
  onReject,
}: FileUploadProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [dragging, setDragging] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [brokenUrl, setBrokenUrl] = useState<string>()

  const picked = value[0]
  const preview = usePreview(variant === 'image' ? picked : undefined)
  const busy = progress !== null && progress !== undefined
  const locked = disabled || busy
  // A single file can always be swapped, so only a multi-file list fills up.
  const full = multiple && value.length >= maxFiles
  const shownError = problem ?? error
  const describedBy =
    [hint && `${id}-hint`, shownError && `${id}-error`].filter(Boolean).join(' ') || undefined

  const take = (list: FileList | null) => {
    if (locked || !list || list.length === 0) return
    const { files, problems } = selectFiles(value, Array.from(list), {
      accept,
      maxSizeMb,
      maxFiles,
      multiple,
    })
    setProblem(problems.length ? problems.join(' ') : null)
    problems.forEach((reason) => onReject?.(reason))
    if (files !== value) onChange(files)
  }

  const open = () => inputRef.current?.click()

  const remove = (index: number) => {
    setProblem(null)
    onChange(value.filter((_, i) => i !== index))
    triggerRef.current?.focus()
  }

  // Always swallow the drop: the browser would otherwise open the file and
  // throw away the form. dragleave also fires on children, hence the check.
  const dropTarget = {
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault()
      const usable = !locked && !full
      e.dataTransfer.dropEffect = usable ? 'copy' : 'none'
      if (usable) setDragging(true)
    },
    onDragLeave: (e: React.DragEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false)
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault()
      setDragging(false)
      if (!full) take(e.dataTransfer.files)
    },
  }

  const chrome = {
    label: label && <Label htmlFor={`${id}-trigger`}>{label}</Label>,
    input: (
      <input
        ref={inputRef}
        type="file"
        multiple={multiple}
        accept={accept}
        disabled={locked}
        hidden
        onChange={(e) => {
          take(e.target.files)
          e.target.value = '' // so the same file can be picked again
        }}
      />
    ),
    error: (
      <p
        id={`${id}-error`}
        role="alert"
        className={cn('text-sm text-destructive', !shownError && 'hidden')}
      >
        {shownError}
      </p>
    ),
  }

  if (variant === 'image') {
    const saved = currentUrl && currentUrl !== brokenUrl ? currentUrl : undefined
    const shown = picked ? preview : saved
    const filled = Boolean(picked || currentUrl)
    return (
      <div className={cn('space-y-2', className)}>
        {chrome.label}
        {chrome.input}
        <div
          {...dropTarget}
          className={cn(
            'relative aspect-[16/10] w-full overflow-hidden rounded-xl border-2 border-dashed transition-colors',
            filled && 'border-solid border-border',
            dragging ? 'border-primary bg-primary/5' : 'border-border',
            dropzoneClassName,
          )}
        >
          {filled ? (
            <>
              {shown ? (
                <img
                  src={shown}
                  alt={picked ? `Preview of ${picked.name}` : 'Current image'}
                  onError={() => !picked && setBrokenUrl(currentUrl)}
                  className="h-full w-full object-cover duration-200 animate-in fade-in-0 motion-reduce:animate-none"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 bg-muted/50 pb-12 text-sm text-muted-foreground">
                  <ImageIcon className="h-6 w-6" />
                  {!picked && 'The current image could not be loaded'}
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 border-t bg-card/95 p-2">
                {busy ? (
                  <ProgressBar value={progress} className="w-full px-1" />
                ) : (
                  <>
                    <Button
                      ref={triggerRef}
                      id={`${id}-trigger`}
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={locked}
                      aria-describedby={describedBy}
                      onClick={open}
                    >
                      <RefreshCw /> Replace
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={locked}
                      className="text-destructive hover:text-destructive"
                      onClick={() => {
                        setProblem(null)
                        if (picked) onChange([])
                        else onRemoveCurrent?.()
                      }}
                    >
                      <Trash2 /> Remove
                    </Button>
                  </>
                )}
              </div>
              {dragging && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-2 bg-card/90 text-sm font-medium">
                  <ImageUp className="h-5 w-5 text-primary" /> Drop to replace
                </div>
              )}
            </>
          ) : (
            <button
              ref={triggerRef}
              id={`${id}-trigger`}
              type="button"
              disabled={locked}
              aria-describedby={describedBy}
              onClick={open}
              className={cn(
                'flex h-full w-full flex-col items-center justify-center gap-2 rounded-lg px-4 text-center transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                locked ? 'cursor-not-allowed opacity-60' : 'hover:bg-muted/50',
              )}
            >
              <span
                className={cn(
                  'flex h-11 w-11 items-center justify-center rounded-full',
                  dragging ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground',
                )}
              >
                {icon ?? <ImagePlus className="h-5 w-5" />}
              </span>
              <span className="text-sm font-medium">{title ?? 'Drop an image here, or browse'}</span>
            </button>
          )}
        </div>
        {hint && (
          <p id={`${id}-hint`} className="text-xs text-muted-foreground">
            {hint}
          </p>
        )}
        {chrome.error}
      </div>
    )
  }

  const fileList = showFileList && value.length > 0 && (
    <ul className="space-y-2" aria-label="Selected files">
      {value.map((file, index) => (
        <FileRow
          key={`${file.name}-${file.size}-${file.lastModified}`}
          file={file}
          locked={locked}
          onRemove={() => remove(index)}
        />
      ))}
    </ul>
  )
  const footer = (
    <>
      {fileList}
      {busy && <ProgressBar value={progress} />}
      {chrome.error}
    </>
  )

  if (variant === 'compact') {
    return (
      <div className={cn('space-y-3', className)} {...dropTarget}>
        {chrome.label}
        {chrome.input}
        <div className="flex flex-wrap items-center gap-3">
          <Button
            ref={triggerRef}
            id={`${id}-trigger`}
            type="button"
            variant="outline"
            disabled={locked || full}
            aria-describedby={describedBy}
            onClick={open}
            className={cn(dragging && 'border-primary bg-primary/5', dropzoneClassName)}
          >
            {icon ?? <Paperclip />}
            {full
              ? `Limit of ${maxFiles} files reached`
              : (title ?? (!multiple && picked ? 'Replace file' : 'Attach file'))}
          </Button>
          {hint && (
            <span id={`${id}-hint`} className="text-xs text-muted-foreground">
              {hint}
            </span>
          )}
        </div>
        {footer}
      </div>
    )
  }

  return (
    <div className={cn('space-y-3', className)}>
      {chrome.label}
      {chrome.input}
      <div {...dropTarget}>
        <button
          ref={triggerRef}
          id={`${id}-trigger`}
          type="button"
          disabled={locked || full}
          aria-describedby={describedBy}
          onClick={open}
          className={cn(
            'flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            dragging
              ? 'border-primary bg-primary/5'
              : 'border-border hover:border-primary/50 hover:bg-muted/40',
            (locked || full) &&
              'cursor-not-allowed opacity-60 hover:border-border hover:bg-transparent',
            dropzoneClassName,
          )}
        >
          <span
            className={cn(
              'flex h-11 w-11 items-center justify-center rounded-full',
              dragging ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground',
            )}
          >
            {icon ?? <UploadCloud className="h-5 w-5" />}
          </span>
          <span className="text-sm font-medium text-foreground">
            {full
              ? `Limit of ${maxFiles} files reached`
              : (title ??
                (!multiple && picked
                  ? 'Drop another file to replace it, or browse'
                  : 'Drop files here, or browse'))}
          </span>
          {hint && (
            <span id={`${id}-hint`} className="text-xs text-muted-foreground">
              {hint}
            </span>
          )}
        </button>
      </div>
      {footer}
    </div>
  )
}
