import { randomUUID } from 'crypto'
import { inventoryAccountsToAdd } from '../../shared/inventoryAccounts'
import { diag } from '../diagnostics'
import { gitFolderStore } from '../gitFolders/GitFolderStore'
import { credentialStore } from '../store/CredentialStore'
import { everyGroup } from '../store/hosts'
import { inventoryStore } from './InventoryStore'

/**
 * An account for each login the inventories state that has none yet, added
 * once a repository has been read; see `inventoryAccountsToAdd`.
 *
 * Every host is looked at, not only the repository just read: the rule is the
 * same for all of them, and an account one sync failed to write is then added
 * by the next. A failure is journalled rather than thrown, since the sync it
 * follows did work, and saying it had not would send somebody to the wrong
 * place.
 */
export function keepInventoryAccounts(): void {
  try {
    const added = inventoryAccountsToAdd(
      [...inventoryStore.allSessions(), ...gitFolderStore.allSessions()],
      everyGroup(),
      credentialStore.list(),
      Date.now(),
      randomUUID
    )
    if (added.length > 0) credentialStore.saveMany(added)
  } catch (err) {
    diag('inventory', `accounts for inventory logins were not added: ${(err as Error).message}`)
  }
}
