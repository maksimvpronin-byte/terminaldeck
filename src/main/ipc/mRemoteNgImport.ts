import { randomUUID } from 'node:crypto'
import { basename } from 'node:path'
import { BrowserWindow, dialog, ipcMain, type WebContents } from 'electron'
import { IPC } from '../../shared/ipc-channels'
import type { MRemoteNgImportResult, MRemoteNgPreviewResult } from '../../shared/mRemoteNgImport'
import {
  availableMRemoteNgPasswords,
  MRemoteNgImportError,
  planMRemoteNgImport,
  readMRemoteNgXml,
  type MRemoteNgDocument
} from '../store/mRemoteNgImport'
import { readMRemoteNgPasswords } from '../store/mRemoteNgPasswords'
import { credentialStore } from '../store/CredentialStore'
import { sessionStore } from '../store/SessionStore'
import { vault } from '../vault/Vault'
import { saveWithVaultSecrets } from './secrets'
import { focusedWin } from './win'

const chooseAgain = 'Choose the XML file again to import it.'
const vaultLocked = 'Unlock the TerminalDeck vault to import passwords.'
const unsupportedPasswords = 'This mRemoteNG password encryption format is not supported.'

export function registerMRemoteNgImportHandlers(): void {
  const previews = new WeakMap<WebContents, { token: string; document: MRemoteNgDocument }>()

  ipcMain.handle(IPC.mRemoteNgPreview, async ({ sender }): Promise<MRemoteNgPreviewResult> => {
    const window = BrowserWindow.fromWebContents(sender) ?? focusedWin()
    const { canceled, filePaths } = await dialog.showOpenDialog(window, {
      properties: ['openFile'],
      filters: [{ name: 'mRemoteNG XML', extensions: ['xml'] }]
    })
    const path = filePaths[0]
    if (canceled || !path) return null

    try {
      const document = await readMRemoteNgXml(path)
      const { groups, sessions } = sessionStore.getAll()
      const saved = new Map(sessions.map((host) => [host.id, host]))
      const credentials = credentialStore.list()
      const hosts = document.connections.flatMap((connection) => {
        const existing = saved.get(connection.host.id)
        const passwords = availableMRemoteNgPasswords(connection, existing, groups, credentials)
        const hasPasswords = Boolean(passwords.secretRef || passwords.gatewaySecretRef)
        if (existing && (!hasPasswords || !document.passwordIterations)) return []
        return [{ ...connection.host, passwordOnly: Boolean(existing), hasPasswords }]
      })
      const hasPasswords = hosts.some((host) => host.hasPasswords)
      const token = randomUUID()
      previews.set(sender, { token, document })
      return {
        token,
        fileName: basename(path),
        hosts,
        alreadySaved: document.connections.length - hosts.length,
        invalid: document.invalid,
        unsupported: document.unsupported,
        passwordFormat: hasPasswords
          ? document.passwordIterations
            ? 'supported'
            : 'unsupported'
          : undefined
      }
    } catch (err) {
      return {
        error:
          err instanceof MRemoteNgImportError
            ? err.message
            : 'Could not read the mRemoteNG XML file.'
      }
    }
  })

  ipcMain.handle(
    IPC.mRemoteNgSave,
    async (
      { sender },
      token: unknown,
      ids: unknown,
      sourcePassword: unknown
    ): Promise<MRemoteNgImportResult> => {
      const preview = previews.get(sender)
      if (!preview || preview.token !== token) return { error: chooseAgain }
      if (
        !Array.isArray(ids) ||
        ids.length > preview.document.connections.length ||
        !ids.every((id) => typeof id === 'string') ||
        (sourcePassword !== undefined && typeof sourcePassword !== 'string')
      ) {
        return { error: 'Invalid connection selection.' }
      }
      const chosen = new Set<string>(ids)
      const document = preview.document
      const connections = document.connections.filter(({ host }) => chosen.has(host.id))
      let plaintext = new Map<string, string>()
      const previewChanged = (): boolean => sender.isDestroyed() || previews.get(sender) !== preview
      if (typeof sourcePassword === 'string') {
        const { groups, sessions } = sessionStore.getAll()
        const saved = new Map(sessions.map((host) => [host.id, host]))
        const credentials = credentialStore.list()
        const encrypted = new Set<string>()
        for (const connection of connections) {
          for (const value of Object.values(
            availableMRemoteNgPasswords(
              connection,
              saved.get(connection.host.id),
              groups,
              credentials
            )
          )) {
            if (value) encrypted.add(value)
          }
        }
        if (encrypted.size) {
          if (!document.passwordIterations) return { error: unsupportedPasswords }
          if (!vault.isUnlocked()) return { error: vaultLocked }
          try {
            plaintext = await readMRemoteNgPasswords(
              encrypted,
              sourcePassword,
              document.passwordIterations,
              () => previewChanged() || !vault.isUnlocked()
            )
          } catch {
            return {
              error: 'Could not open the mRemoteNG passwords. Check the export password and file.'
            }
          }
          if (previewChanged()) return { error: chooseAgain }
          if (!vault.isUnlocked()) return { error: vaultLocked }
        }
      }

      // Read the live store after decryption so a concurrent save or import wins.
      const current = sessionStore.getAll()
      const now = Date.now()
      const plan = planMRemoteNgImport(document, chosen, current, now)
      const imported = plan.sessions.length
      const secrets: Record<string, string> = {}
      if (plaintext.size) {
        const updated = new Map(plan.sessions.map((host) => [host.id, host]))
        const saved = new Map(current.sessions.map((host) => [host.id, host]))
        const groups = [...current.groups, ...plan.groups]
        const credentials = credentialStore.list()
        for (const connection of connections) {
          const id = connection.host.id
          const profile = updated.get(id) ?? saved.get(id)
          if (!profile) continue
          const passwords = availableMRemoteNgPasswords(connection, profile, groups, credentials)
          const next = { ...profile, updatedAt: now }
          let changed = false
          for (const field of ['secretRef', 'gatewaySecretRef'] as const) {
            const secret = plaintext.get(passwords[field] ?? '')
            if (!secret) continue
            const ref = randomUUID()
            secrets[ref] = secret
            next[field] = ref
            changed = true
          }
          if (changed) updated.set(id, next)
        }
        plan.sessions = [...updated.values()]
      }

      if (plan.sessions.length) {
        saveWithVaultSecrets(secrets, () => sessionStore.saveMany(plan.groups, plan.sessions))
      }
      previews.delete(sender)
      return { imported, passwords: Object.keys(secrets).length }
    }
  )
}
