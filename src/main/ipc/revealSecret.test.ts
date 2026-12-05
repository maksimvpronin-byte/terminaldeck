import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

let userData = ''
vi.mock('electron', () => ({ app: { getPath: (): string => userData } }))
userData = mkdtempSync(join(tmpdir(), 'terminaldeck-reveal-'))

const { gitFolderStore } = await import('../gitFolders/GitFolderStore')
const { inventoryStore } = await import('../inventory/InventoryStore')
const { credentialStore } = await import('../store/CredentialStore')
const { sessionStore } = await import('../store/SessionStore')
const { vault } = await import('../vault/Vault')
const { revealSavedSecret } = await import('./revealSecret')
const password = 'test master password'

beforeAll(async () => {
  await vault.create(password)
  vault.changeSecrets(
    {
      'host-ref': 'host password',
      'gateway-ref': 'gateway password',
      'group-rdp-ref': 'RDP password',
      'account-ref': 'account password',
      'inventory-ref': 'inventory password',
      'git-ref': 'Git folder password',
      'orphan-ref': 'unreferenced password'
    },
    []
  )
  sessionStore.saveSession({
    id: 'host',
    name: 'Host',
    host: 'host.example.test',
    groupId: 'group',
    tags: [],
    logToFile: false,
    portForwards: [],
    createdAt: 0,
    updatedAt: 0,
    secretRef: 'host-ref',
    gatewaySecretRef: 'gateway-ref'
  })
  sessionStore.saveGroup({
    id: 'group',
    name: 'Group',
    parentId: null,
    rdpSecretRef: 'group-rdp-ref'
  })
  credentialStore.save({
    id: 'account',
    name: 'Account',
    username: 'test',
    authMethod: 'password',
    secretRef: 'account-ref',
    createdAt: 0,
    updatedAt: 0
  })
  inventoryStore.saveOverride({ nodeId: 'repo-host', secretRef: 'inventory-ref' })
  gitFolderStore.saveOverride({ nodeId: 'repo-host', secretRef: 'git-ref' })
})

afterAll(() => {
  vault.lock()
  rmSync(userData, { recursive: true, force: true })
})

describe('revealing a saved field', () => {
  it.each([
    ['session', 'host', 'secretRef', 'host password'],
    ['session', 'host', 'gatewaySecretRef', 'gateway password'],
    ['group', 'group', 'rdpSecretRef', 'RDP password'],
    ['credential', 'account', 'secretRef', 'account password'],
    ['inventoryOverride', 'repo-host', 'secretRef', 'inventory password'],
    ['gitFolderOverride', 'repo-host', 'secretRef', 'Git folder password']
  ])('looks up %s %s %s in the saved store', (scope, id, field, expected) => {
    expect(revealSavedSecret({ scope, id, field, secretRef: 'orphan-ref' })).toBe(expected)
  })

  it('refuses arbitrary references and fields that do not belong to the item', () => {
    expect(revealSavedSecret('orphan-ref')).toBeUndefined()
    expect(
      revealSavedSecret({ scope: 'session', id: 'orphan-ref', field: 'secretRef' })
    ).toBeUndefined()
    expect(
      revealSavedSecret({ scope: 'session', id: 'host', field: 'rdpSecretRef' })
    ).toBeUndefined()
  })

  it('refuses to reveal a saved password with the vault locked', async () => {
    vault.lock()
    try {
      expect(() => revealSavedSecret({ scope: 'session', id: 'host', field: 'secretRef' })).toThrow(
        /locked/i
      )
    } finally {
      await vault.unlock(password)
    }
  })
})
