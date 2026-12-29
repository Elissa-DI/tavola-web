/** Pure rules for picking files: what is accepted and what the list becomes. */

export interface FileLimits {
  /** Same syntax as the input's `accept`: MIME types, `image/*` or `.ext`. */
  accept: string
  maxSizeMb: number
  maxFiles: number
  multiple: boolean
}

/** Some systems report no type at all; the extension is the next best hint. */
const TYPE_BY_EXTENSION: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.pdf': 'application/pdf',
  '.csv': 'text/csv',
}

const extensionOf = (name: string): string => {
  const dot = name.lastIndexOf('.')
  return dot > 0 ? name.slice(dot).toLowerCase() : ''
}

const typeOf = (file: File): string =>
  file.type.toLowerCase() || TYPE_BY_EXTENSION[extensionOf(file.name)] || ''

export const isImageFile = (file: File): boolean => typeOf(file).startsWith('image/')

/** True when any rule in `accept` covers the file. An unknown type never passes. */
export function matchesAccept(file: File, accept: string): boolean {
  const rules = accept
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean)
  if (rules.length === 0) return true
  const type = typeOf(file)
  const extension = extensionOf(file.name)
  return rules.some((rule) => {
    if (rule === '*/*') return true
    if (rule.startsWith('.')) return extension === rule
    if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1))
    return type === rule
  })
}

const sameFile = (a: File, b: File): boolean =>
  a.name === b.name && a.size === b.size && a.lastModified === b.lastModified

export function prettySize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

/**
 * The list after picking `picked`, and why anything was left out. A single-file
 * control replaces what it holds; a multi-file one adds, skipping duplicates.
 */
export function selectFiles(
  current: File[],
  picked: File[],
  { accept, maxSizeMb, maxFiles, multiple }: FileLimits,
): { files: File[]; problems: string[] } {
  const problems: string[] = []
  const files = multiple ? [...current] : []
  const limit = multiple ? maxFiles : 1

  for (const file of picked) {
    if (!matchesAccept(file, accept)) {
      problems.push(`"${file.name}" is not a supported file type.`)
    } else if (file.size === 0) {
      problems.push(`"${file.name}" is empty.`)
    } else if (file.size > maxSizeMb * 1024 * 1024) {
      problems.push(
        `"${file.name}" is ${prettySize(file.size)}. The limit is ${maxSizeMb} MB per file.`,
      )
    } else if (files.some((f) => sameFile(f, file))) {
      problems.push(`"${file.name}" is already in the list.`)
    } else if (files.length >= limit) {
      problems.push(
        multiple
          ? `You can add up to ${limit} files. "${file.name}" was left out.`
          : `Only one file fits here. "${file.name}" was left out.`,
      )
    } else {
      files.push(file)
    }
  }
  // Nothing valid was picked: keep what was there.
  return { files: files.length ? files : current, problems }
}
