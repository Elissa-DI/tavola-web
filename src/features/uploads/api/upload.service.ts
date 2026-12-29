import { authorizedAPI } from '@/config/axios.config'
import type { ApiEnvelope } from '@/features/auth/interfaces'

export interface UploadedImage {
  /** Save this on the record that shows the image. */
  url: string
  content_type: string
  size_bytes: number
}

export const uploadService = {
  async image(
    file: File,
    options: { signal?: AbortSignal; onProgress?: (percent: number) => void } = {},
  ): Promise<UploadedImage> {
    const body = new FormData()
    body.append('file', file)
    const res = await authorizedAPI.post<ApiEnvelope<UploadedImage>>('/uploads/images', body, {
      signal: options.signal,
      onUploadProgress: (e) => {
        if (e.total) options.onProgress?.((e.loaded / e.total) * 100)
      },
    })
    if (!res.data.data?.url) throw new Error('The server did not return the image')
    return res.data.data
  },
}
