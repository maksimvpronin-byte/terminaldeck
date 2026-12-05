import { gitFolderStore } from '../gitFolders/GitFolderStore'
import { inventoryStore } from '../inventory/InventoryStore'
import { credentialStore } from '../store/CredentialStore'
import { sessionStore } from '../store/SessionStore'
import { vault } from '../vault/Vault'
import { requireUnlocked } from '../vault/locked'

/** Resolve the reference from the saved item, never from a proposed edit. */
export function revealSavedSecret(target: unknown): string | undefined {
  requireUnlocked()
  if (!target || typeof target !== 'object') return undefined
  const { scope, id, field } = target as Record<string, unknown>
  if (typeof id !== 'string' || id.length === 0) return undefined

  const ref = reference(scope, id, field)
  return ref ? vault.getSecret(ref) : undefined
}

function reference(scope: unknown, id: string, field: unknown): string | undefined {
  if (scope === 'credential') {
    return field === 'secretRef' ? credentialStore.find(id)?.secretRef : undefined
  }
  if (field === 'rdpSecretRef') {
    return scope === 'group'
      ? sessionStore.getAll().groups.find((group) => group.id === id)?.rdpSecretRef
      : undefined
  }
  if (field !== 'secretRef' && field !== 'gatewaySecretRef') return undefined
  switch (scope) {
    case 'session':
      return sessionStore.getAll().sessions.find((session) => session.id === id)?.[field]
    case 'group':
      return sessionStore.getAll().groups.find((group) => group.id === id)?.[field]
    case 'inventoryOverride':
      return inventoryStore.overrides().find((override) => override.nodeId === id)?.[field]
    case 'gitFolderOverride':
      return gitFolderStore.overrides().find((override) => override.nodeId === id)?.[field]
  }
  return undefined
}
