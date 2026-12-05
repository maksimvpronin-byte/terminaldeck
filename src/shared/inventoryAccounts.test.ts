import { describe, it, expect } from 'vitest'
import { inventoryAccountsToAdd } from './inventoryAccounts'
import { applyOverride } from './overrides'
import type { Credential, SessionGroup, SessionProfile } from './types'

const groups: SessionGroup[] = [
  { id: 'all', name: 'all', parentId: null, username: 'devops', inventoryLogin: true },
  { id: 'keys', name: 'keys', parentId: 'all', authMethod: 'privateKey', privateKeyPath: '/k' },
  { id: 'picked', name: 'picked', parentId: 'all', credentialId: 'admin' },
  { id: 'typed', name: 'typed', parentId: 'all', username: 'local' }
]

function host(id: string, groupId: string, own: Partial<SessionProfile> = {}): SessionProfile {
  return {
    id,
    name: id,
    host: id,
    groupId,
    tags: [],
    logToFile: false,
    portForwards: [],
    createdAt: 0,
    updatedAt: 0,
    ...own
  }
}

const admin: Credential = {
  id: 'admin',
  name: 'admin',
  username: 'root',
  authMethod: 'password',
  createdAt: 0,
  updatedAt: 0
}

let ids = 0
const add = (hosts: SessionProfile[], credentials: Credential[] = [admin]): Credential[] =>
  inventoryAccountsToAdd(hosts, groups, credentials, 5, () => `new-${++ids}`)

describe('the accounts a sync adds', () => {
  it('adds one per login, named after it, however many hosts sign in as it', () => {
    const added = add([
      host('a', 'all'),
      host('b', 'all'),
      host('c', 'all', { username: 'ta_ci', inventoryLogin: true })
    ])
    expect(added.map((c) => c.username)).toEqual(['devops', 'ta_ci'])
    expect(added[0]).toMatchObject({
      name: 'devops',
      authMethod: 'password',
      fromInventory: true,
      createdAt: 5,
      updatedAt: 5
    })
    expect(added[0].secretRef).toBeUndefined()
  })

  it('adds a desktop’s login as well', () => {
    expect(add([host('dc', 'all', { protocol: 'rdp' })]).map((c) => c.username)).toEqual(['devops'])
  })

  it('creates no accounts for local login overrides on hosts or groups', () => {
    const group = applyOverride(groups[0], {
      nodeId: 'all',
      username: 'local-ssh',
      rdpUsername: 'local-rdp'
    })
    const imported = host('own', 'all', { username: 'devops', inventoryLogin: true })
    const local = applyOverride(imported, { nodeId: imported.id, username: 'local-host' })

    expect(
      inventoryAccountsToAdd(
        [local, host('ssh', 'all'), host('desktop', 'all', { protocol: 'rdp' })],
        [group],
        [],
        5,
        () => 'new'
      )
    ).toEqual([])
  })

  it('leaves out a key, an account picked, and a login no inventory stated', () => {
    expect(add([host('k', 'keys'), host('p', 'picked'), host('t', 'typed')])).toEqual([])
  })

  it('adds none for a login that has its account, whatever was changed on it', () => {
    const changed: Credential = {
      ...admin,
      id: 'kept',
      username: 'devops',
      authMethod: 'privateKey',
      fromInventory: true
    }
    expect(add([host('a', 'all')], [changed])).toEqual([])
  })

  it('adds one beside an account of that login made by hand', () => {
    const own: Credential = { ...admin, id: 'mine', username: 'devops' }
    expect(add([host('a', 'all')], [own]).map((c) => c.username)).toEqual(['devops'])
  })
})
