import { authChain, inventoryLoginOf } from './authResolution'
import { protocolOf } from './protocols'
import type { Credential, SessionGroup, SessionProfile } from './types'

/**
 * The accounts a sync adds: one for each login these hosts sign in with by
 * password because an inventory says so, that has no account kept for it yet.
 *
 * Every such login, whether or not a host already has a password saved for it
 * somewhere along the way: the rule stays one sentence long, and an account
 * that arrives empty costs nothing. One deleted by hand comes back, empty, on
 * the next sync while an inventory still names its login; one whose method was
 * changed by hand is still the account for that login, and is not added again.
 */
export function inventoryAccountsToAdd(
  hosts: SessionProfile[],
  groups: SessionGroup[],
  credentials: Credential[],
  now: number,
  newId: () => string
): Credential[] {
  const kept = new Set(credentials.filter((c) => c.fromInventory).map((c) => c.username))
  const added: Credential[] = []
  for (const host of hosts) {
    const chain = authChain(host, host.groupId, groups, {
      protocol: protocolOf(host),
      credentials
    })
    const login = inventoryLoginOf(chain, credentials)
    if (!login || kept.has(login)) continue
    kept.add(login)
    added.push({
      id: newId(),
      name: login,
      username: login,
      authMethod: 'password',
      fromInventory: true,
      createdAt: now,
      updatedAt: now
    })
  }
  return added
}
