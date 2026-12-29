import { useEffect, useRef, useState } from 'react'

import { FileUpload } from '@/components/file-upload'
import { getApiErrorMessage } from '@/lib/api-error'
import { uploadService } from '../api/upload.service'

interface ImageUploadFieldProps {
  /** The image link the form holds; empty for none. */
  value: string
  onChange: (url: string) => void
  /** True while an upload runs, so the form can hold its submit button. */
  onBusyChange?: (busy: boolean) => void
  label?: string
  hint?: string
  disabled?: boolean
  className?: string
}

/**
 * A form field that uploads a picture as soon as it is picked and hands back its
 * link. Images that are never saved are removed by the server after a day.
 */
export function ImageUploadField({
  value,
  onChange,
  onBusyChange,
  label,
  hint = 'JPEG, PNG or WebP, up to 5 MB.',
  disabled,
  className,
}: ImageUploadFieldProps) {
  const [files, setFiles] = useState<File[]>([])
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const running = useRef<AbortController | null>(null)

  useEffect(() => () => running.current?.abort(), [])

  const pick = async (next: File[]) => {
    setError(null)
    if (next.length === 0) {
      setFiles([])
      onChange('')
      return
    }
    const controller = new AbortController()
    running.current = controller
    setFiles(next)
    setProgress(0)
    onBusyChange?.(true)
    try {
      const image = await uploadService.image(next[0], {
        signal: controller.signal,
        onProgress: setProgress,
      })
      onChange(image.url)
    } catch (err) {
      if (controller.signal.aborted) return
      // Back to the image the form still holds.
      setFiles([])
      setError(getApiErrorMessage(err, 'The image could not be uploaded'))
    } finally {
      if (!controller.signal.aborted) {
        setProgress(null)
        onBusyChange?.(false)
      }
    }
  }

  return (
    <FileUpload
      variant="image"
      value={files}
      onChange={(next) => void pick(next)}
      currentUrl={value || undefined}
      onRemoveCurrent={() => onChange('')}
      progress={progress}
      error={error}
      label={label}
      hint={hint}
      disabled={disabled}
      className={className}
    />
  )
}
