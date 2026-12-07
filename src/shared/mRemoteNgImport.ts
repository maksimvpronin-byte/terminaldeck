import type { Protocol } from './protocols'

export interface MRemoteNgImportHost {
  id: string
  name: string
  host: string
  protocol: Protocol
  port: number
  username?: string
  folders: string[]
  /** A saved host that can receive missing passwords on this import. */
  passwordOnly?: boolean
  hasPasswords?: boolean
}

export interface MRemoteNgImportPreview {
  token: string
  fileName: string
  hosts: MRemoteNgImportHost[]
  unsupported: number
  invalid: number
  alreadySaved: number
  passwordFormat?: 'supported' | 'unsupported'
}

export type MRemoteNgPreviewResult = MRemoteNgImportPreview | { error: string } | null

export type MRemoteNgImportResult = { imported: number; passwords: number } | { error: string }
