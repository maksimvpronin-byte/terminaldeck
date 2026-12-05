import { describe, it, expect } from 'vitest'
import { resolveAuth, inheritedFrom, sourceOf } from './authResolution'
import { applyOverride } from './overrides'
import type { Credential, SessionGroup } from './types'

const groups: SessionGroup[] = [
  { id: 'root', name: 'Infra', parentId: null, username: 'deploy', port: 2222 },
  { id: 'prod', name: 'Prod', parentId: 'root', username: 'root', secretRef: 'prod-secret' },
  { id: 'empty', name: 'Empty', parentId: 'root' }
]

describe('resolveAuth', () => {
  it('falls back to defaults with nothing set anywhere', () => {
    expect(resolveAuth({}, null, groups)).toEqual({
      port: 22,
      username: '',
      authMethod: 'password',
      privateKeyPath: undefined,
      secretRef: undefined,
      agentForward: false,
      jumpHostId: null,
      onConnectCommand: undefined,
      followTerminalCwd: false
    })
  })

  it("takes the session's own value first", () => {
    expect(resolveAuth({ username: 'mine' }, 'prod', groups).username).toBe('mine')
  })

  it('inherits from the immediate group', () => {
    expect(resolveAuth({}, 'prod', groups).username).toBe('root')
    expect(resolveAuth({}, 'prod', groups).secretRef).toBe('prod-secret')
  })

  it("keeps a host's own credential when it joins a group that states one", () => {
    // Dragging a host into a group does not re-credential it: the nearest value
    // wins, so the group's password stays unused until the host's own is dropped.
    expect(resolveAuth({ secretRef: 'own-secret' }, 'prod', groups).secretRef).toBe('own-secret')
    expect(resolveAuth({}, 'prod', groups).secretRef).toBe('prod-secret')
  })

  it('walks up to a grandparent for values the parent does not set', () => {
    // 'prod' sets no port, so it comes from 'root'.
    expect(resolveAuth({}, 'prod', groups).port).toBe(2222)
  })

  it('passes straight through a group that sets nothing', () => {
    expect(resolveAuth({}, 'empty', groups).username).toBe('deploy')
  })

  it('treats an empty string as unset, so a blank field inherits', () => {
    expect(resolveAuth({ username: '' }, 'prod', groups).username).toBe('root')
  })

  it('keeps an explicit false for booleans rather than inheriting true', () => {
    const withForward: SessionGroup[] = [{ id: 'g', name: 'g', parentId: null, agentForward: true }]
    expect(resolveAuth({ agentForward: false }, 'g', withForward).agentForward).toBe(false)
    expect(resolveAuth({}, 'g', withForward).agentForward).toBe(true)
  })

  it('survives a group cycle instead of looping forever', () => {
    const cyclic: SessionGroup[] = [
      { id: 'a', name: 'a', parentId: 'b' },
      { id: 'b', name: 'b', parentId: 'a', username: 'x' }
    ]
    expect(resolveAuth({}, 'a', cyclic).username).toBe('x')
  })

  it('ignores a missing group id', () => {
    expect(resolveAuth({ username: 'own' }, 'nope', groups).username).toBe('own')
  })
})

describe('opting out of inheritance', () => {
  it('ignores the group entirely when the session opts out', () => {
    const own = { inheritAuth: false, username: 'solo' }
    expect(resolveAuth(own, 'prod', groups)).toMatchObject({
      username: 'solo',
      port: 22,
      secretRef: undefined
    })
  })

  it('falls back to defaults for fields the opted-out session leaves blank', () => {
    expect(resolveAuth({ inheritAuth: false }, 'prod', groups)).toEqual({
      port: 22,
      username: '',
      authMethod: 'password',
      privateKeyPath: undefined,
      secretRef: undefined,
      agentForward: false,
      jumpHostId: null,
      onConnectCommand: undefined,
      followTerminalCwd: false
    })
  })

  it('still inherits when the flag is explicitly true', () => {
    expect(resolveAuth({ inheritAuth: true }, 'prod', groups).username).toBe('root')
  })

  it('lets an opted-out group contribute its own values but not its parent’s', () => {
    const chain: SessionGroup[] = [
      { id: 'root', name: 'Infra', parentId: null, port: 2222, username: 'deploy' },
      { id: 'child', name: 'Child', parentId: 'root', inheritAuth: false, username: 'local' }
    ]
    const resolved = resolveAuth({}, 'child', chain)
    expect(resolved.username).toBe('local')
    // 'root' sets the port, but the walk stopped at 'child'.
    expect(resolved.port).toBe(22)
  })

  it('reports no inheritance source once opted out', () => {
    expect(inheritedFrom({ inheritAuth: false }, 'prod', groups, 'username')).toBeUndefined()
  })
})

describe('inheritedFrom', () => {
  it('names the group a blank field will take its value from', () => {
    expect(inheritedFrom({}, 'prod', groups, 'username')?.name).toBe('Prod')
    expect(inheritedFrom({}, 'prod', groups, 'port')?.name).toBe('Infra')
  })

  it('returns nothing when the value is the session own', () => {
    expect(inheritedFrom({ username: 'mine' }, 'prod', groups, 'username')).toBeUndefined()
  })

  it('returns nothing when no ancestor defines it', () => {
    expect(inheritedFrom({}, 'prod', groups, 'privateKeyPath')).toBeUndefined()
  })
})

describe('sourceOf', () => {
  it("calls the item's own value its own, which inheritedFrom cannot", () => {
    expect(sourceOf({ secretRef: 'mine' }, 'prod', groups, 'secretRef')).toBe('self')
  })

  it('names the group a blank field takes its value from', () => {
    expect(sourceOf({}, 'prod', groups, 'secretRef')).toMatchObject({ id: 'prod' })
  })

  it('is undefined when nothing in the chain states it', () => {
    expect(sourceOf({}, 'prod', groups, 'privateKeyPath')).toBeUndefined()
  })

  it('tells a key file and its passphrase apart when they come from different levels', () => {
    const chain: SessionGroup[] = [
      { id: 'keys', name: 'Keys', parentId: null, privateKeyPath: '/k/id_ed25519' }
    ]
    // A leftover password on the host would be handed to the group's key.
    const host = { secretRef: 'old-password' }
    expect(sourceOf(host, 'keys', chain, 'privateKeyPath')).toMatchObject({ id: 'keys' })
    expect(sourceOf(host, 'keys', chain, 'secretRef')).toBe('self')
  })
})

describe('onConnectCommand', () => {
  const withCommands: SessionGroup[] = [
    { id: 'root', name: 'Infra', parentId: null, onConnectCommand: 'cd /srv' },
    { id: 'prod', name: 'Prod', parentId: 'root', onConnectCommand: 'sudo -i' },
    { id: 'plain', name: 'Plain', parentId: 'root' }
  ]

  it('is unset when nothing states one', () => {
    expect(resolveAuth({}, null, withCommands).onConnectCommand).toBeUndefined()
  })

  it('takes the nearest group, so a subgroup can replace what the parent runs', () => {
    expect(resolveAuth({}, 'prod', withCommands).onConnectCommand).toBe('sudo -i')
  })

  it('walks past a group that states none', () => {
    expect(resolveAuth({}, 'plain', withCommands).onConnectCommand).toBe('cd /srv')
  })

  it('lets a host state its own', () => {
    expect(resolveAuth({ onConnectCommand: 'tmux a' }, 'prod', withCommands).onConnectCommand).toBe(
      'tmux a'
    )
  })

  it('treats a blank field as unset, so clearing it inherits again', () => {
    expect(resolveAuth({ onConnectCommand: '' }, 'prod', withCommands).onConnectCommand).toBe(
      'sudo -i'
    )
  })

  it('is dropped along with everything else when the host opts out', () => {
    const own = { inheritAuth: false as const }
    expect(resolveAuth(own, 'prod', withCommands).onConnectCommand).toBeUndefined()
  })
})

describe('followTerminalCwd', () => {
  const groupsWithFollow: SessionGroup[] = [
    { id: 'root', name: 'Infra', parentId: null, followTerminalCwd: true },
    { id: 'quiet', name: 'Quiet', parentId: 'root', followTerminalCwd: false },
    { id: 'plain', name: 'Plain', parentId: 'root' }
  ]

  it('is off unless something asks for it', () => {
    expect(resolveAuth({}, null, groupsWithFollow).followTerminalCwd).toBe(false)
  })

  it('is inherited from a group', () => {
    expect(resolveAuth({}, 'plain', groupsWithFollow).followTerminalCwd).toBe(true)
  })

  it('lets a subgroup switch it back off, since false is a real answer', () => {
    expect(resolveAuth({}, 'quiet', groupsWithFollow).followTerminalCwd).toBe(false)
  })

  it('lets a host switch it off inside a group that wants it', () => {
    expect(
      resolveAuth({ followTerminalCwd: false }, 'plain', groupsWithFollow).followTerminalCwd
    ).toBe(false)
  })
})

describe('file access', () => {
  it('inherits the whole configuration and lets a host select ordinary SFTP', () => {
    const fileAccess = { protocol: 'scp' as const, shell: 'sudo -n -i -u postgres' }
    const groups = [{ id: 'g', name: 'g', parentId: null, fileAccess }]
    expect(resolveAuth({}, 'g', groups).fileAccess).toEqual(fileAccess)
    expect(resolveAuth({ fileAccess: { protocol: 'sftp' } }, 'g', groups).fileAccess).toEqual({
      protocol: 'sftp'
    })
    expect(resolveAuth({ inheritAuth: false }, 'g', groups).fileAccess).toBeUndefined()
  })
})

describe('the RDP half of a group, and default accounts', () => {
  const account = {
    id: 'acc',
    name: 'domain admin',
    username: 'corp-admin',
    authMethod: 'password' as const,
    secretRef: 'acc-secret',
    createdAt: 1,
    updatedAt: 1
  }
  const mixed: SessionGroup[] = [
    {
      id: 'dc',
      name: 'DC',
      parentId: null,
      port: 2222,
      username: 'root',
      secretRef: 'ssh-secret',
      rdpPort: 3390,
      rdpUsername: 'corp-ops',
      rdpSecretRef: 'rdp-secret'
    },
    { id: 'legacy', name: 'Legacy', parentId: null, port: 2222, username: 'root' },
    { id: 'acct', name: 'Accounted', parentId: null, credentialId: 'acc', username: 'ignored' }
  ]

  it('gives an SSH host the SSH half and an RDP host the RDP half', () => {
    expect(resolveAuth({}, 'dc', mixed)).toMatchObject({
      port: 2222,
      username: 'root',
      secretRef: 'ssh-secret'
    })
    expect(resolveAuth({}, 'dc', mixed, { protocol: 'rdp' })).toMatchObject({
      port: 3390,
      username: 'corp-ops',
      secretRef: 'rdp-secret'
    })
  })

  it('never hands an RDP host the SSH port, but keeps the shared login for old groups', () => {
    expect(resolveAuth({}, 'legacy', mixed, { protocol: 'rdp' })).toMatchObject({
      port: 3389,
      username: 'root'
    })
  })

  it('signs in with a folder’s default account, unless the host names a login', () => {
    expect(resolveAuth({}, 'acct', mixed, { credentials: [account] })).toMatchObject({
      username: 'corp-admin',
      secretRef: 'acc-secret'
    })
    expect(
      resolveAuth({ username: 'me' }, 'acct', mixed, { credentials: [account] }).username
    ).toBe('me')
    // A deleted account names nothing, and the walk goes on past it.
    expect(resolveAuth({}, 'acct', mixed, { credentials: [] }).username).toBe('ignored')
  })
})

/*
 * An SSH host switched to RDP keeps the method it had, and the dialog goes on
 * showing that method's box: a key's passphrase, not a Windows password. That
 * passphrase went to the desktop as the password.
 */
describe('a desktop that still says it signs in with a key', () => {
  it('sends the far end no passphrase as its password', () => {
    const own = { authMethod: 'privateKey' as const, privateKeyPath: '/k', secretRef: 'pp' }
    expect(resolveAuth(own, null, [], { protocol: 'rdp' }).secretRef).toBeUndefined()
    expect(
      resolveAuth({ ...own, authMethod: 'agent' as const }, null, [], { protocol: 'rdp' }).secretRef
    ).toBeUndefined()
  })

  it('keeps a desktop’s own password under a group that signs in with a key', () => {
    const groups: SessionGroup[] = [
      { id: 'keys', name: 'Keys', parentId: null, authMethod: 'privateKey', privateKeyPath: '/k' }
    ]
    expect(resolveAuth({ secretRef: 'win' }, 'keys', groups, { protocol: 'rdp' }).secretRef).toBe(
      'win'
    )
    expect(
      resolveAuth({ authMethod: 'password', secretRef: 'win' }, null, [], { protocol: 'rdp' })
        .secretRef
    ).toBe('win')
  })
})

/**
 * A group a git folder left out, frozen on the host it held: read in its own
 * place, between the host and the group the host now hangs off.
 */
describe('a frozen group on a host', () => {
  const groups = [{ id: 'g', name: 'prod', parentId: null, username: 'root', port: 22 }]
  const web = { id: 'w', name: 'web', parentId: 'g', username: 'deploy', port: 5985 }
  const host = { username: '', frozen: { w: web }, groupOrder: ['g', 'w'], memberOf: ['g', 'w'] }

  it('sits between the host and its group', () => {
    expect(resolveAuth(host, 'g', groups)).toMatchObject({ username: 'deploy', port: 5985 })
    expect(resolveAuth({ ...host, username: 'me' }, 'g', groups).username).toBe('me')
  })

  it('is read as a group is by a desktop, so its port is not taken', () => {
    expect(resolveAuth(host, 'g', groups, { protocol: 'rdp' })).toMatchObject({
      username: 'deploy',
      port: 3389
    })
  })

  it('is named where a field says what it inherits', () => {
    expect(inheritedFrom(host, 'g', groups, 'username')?.name).toBe('web')
  })

  it('is left out by a host that stands on its own settings', () => {
    expect(resolveAuth({ ...host, inheritAuth: false }, 'g', groups).username).toBe('')
  })
})

describe('the account a sync keeps for an inventory’s login', () => {
  const kept: Credential = {
    id: 'kept',
    name: 'devops (team)',
    username: 'devops',
    authMethod: 'password',
    secretRef: 'kept-secret',
    fromInventory: true,
    createdAt: 0,
    updatedAt: 0
  }
  const repo: SessionGroup[] = [
    { id: 'all', name: 'all', parentId: null, username: 'devops', inventoryLogin: true },
    {
      id: 'keys',
      name: 'keys',
      parentId: 'all',
      authMethod: 'privateKey',
      privateKeyPath: '/k'
    },
    { id: 'saved', name: 'saved', parentId: 'all', secretRef: 'group-secret' },
    { id: 'picked', name: 'picked', parentId: 'all', credentialId: 'admin' }
  ]
  const context = { credentials: [kept] }
  const accounts = [kept, { ...kept, id: 'other', username: 'local-admin' }]

  it('gives its password to a host the inventory signs in as that login', () => {
    expect(resolveAuth({}, 'all', repo, context)).toMatchObject({
      username: 'devops',
      authMethod: 'password',
      secretRef: 'kept-secret'
    })
    expect(resolveAuth({}, 'all', repo, { ...context, protocol: 'rdp' }).secretRef).toBe(
      'kept-secret'
    )
  })

  it.each(['local-admin', 'devops'])(
    'does not use an inventory account for the local override %s',
    (username) => {
      const imported = { id: 'host', username: 'devops', inventoryLogin: true }
      const host = applyOverride(imported, { nodeId: imported.id, username })
      const group = applyOverride(repo[0], { nodeId: repo[0].id, username })
      const settings = { credentials: accounts }

      expect(resolveAuth(host, 'all', repo, settings)).toMatchObject({
        username,
        secretRef: undefined
      })
      expect(resolveAuth({}, group.id, [group], settings)).toMatchObject({
        username,
        secretRef: undefined
      })
    }
  )

  it.each(['local-admin', 'devops'])(
    'uses the group’s RDP login %s without the inventory account password',
    (rdpUsername) => {
      const group = applyOverride(repo[0], { nodeId: repo[0].id, rdpUsername })
      const settings = { credentials: accounts }

      expect(resolveAuth({}, group.id, [group], { ...settings, protocol: 'rdp' })).toMatchObject({
        username: rdpUsername,
        secretRef: undefined
      })
      expect(resolveAuth({}, group.id, [group], settings).secretRef).toBe('kept-secret')
    }
  )

  it('asks while the account has no password saved', () => {
    const empty = { ...kept, secretRef: undefined }
    expect(resolveAuth({}, 'all', repo, { credentials: [empty] }).secretRef).toBeUndefined()
  })

  it('leaves a password saved along the way in place', () => {
    expect(resolveAuth({}, 'saved', repo, context).secretRef).toBe('group-secret')
    expect(resolveAuth({ secretRef: 'own' }, 'all', repo, context).secretRef).toBe('own')
  })

  it('leaves a host that signs in with a key alone', () => {
    expect(resolveAuth({}, 'keys', repo, context)).toMatchObject({
      authMethod: 'privateKey',
      secretRef: undefined
    })
  })

  it('leaves the sign-in to an account the chain picks itself', () => {
    const admin: Credential = { ...kept, id: 'admin', username: 'root', secretRef: 'admin-secret' }
    expect(resolveAuth({}, 'picked', repo, { credentials: [kept, admin] })).toMatchObject({
      username: 'root',
      secretRef: 'admin-secret'
    })
  })

  // A password kept for one team's machines is not tried on another that
  // shares the login by chance.
  it('never reaches a login no inventory stated', () => {
    expect(resolveAuth({ username: 'devops' }, 'all', repo, context).secretRef).toBeUndefined()
    expect(resolveAuth({ username: 'devops' }, null, [], context).secretRef).toBeUndefined()
  })

  it('takes only an account a sync made, for that login, signing in by password', () => {
    const credentials = [
      { ...kept, fromInventory: undefined },
      { ...kept, id: 'other', username: 'deploy' },
      { ...kept, id: 'key', authMethod: 'privateKey' as const }
    ]
    expect(resolveAuth({}, 'all', repo, { credentials }).secretRef).toBeUndefined()
  })
})
