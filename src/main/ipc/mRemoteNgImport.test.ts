import { createCipheriv, pbkdf2Sync, randomBytes } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, rmdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it, vi } from 'vitest'
import { IPC } from '../../shared/ipc-channels'
import type { MRemoteNgImportResult, MRemoteNgImportPreview } from '../../shared/mRemoteNgImport'

const mocks = vi.hoisted(() => ({
  path: '',
  handlers: new Map<string, (...args: unknown[]) => unknown>()
}))
vi.mock('electron', () => ({
  app: { getPath: () => mocks.path },
  BrowserWindow: { fromWebContents: () => ({}) },
  dialog: {
    showOpenDialog: async () => ({
      canceled: false,
      filePaths: [join(mocks.path, 'connections.xml')]
    })
  },
  ipcMain: {
    handle: (channel: string, handler: (...args: unknown[]) => unknown) =>
      mocks.handlers.set(channel, handler)
  }
}))

function encryptedPassword(plaintext: string, password: string): string {
  const salt = randomBytes(16)
  const iv = randomBytes(16)
  const key = pbkdf2Sync(Buffer.from(password, 'latin1'), salt, 1000, 32, 'sha1')
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  cipher.setAAD(salt)
  return Buffer.concat([
    salt,
    iv,
    cipher.update(plaintext, 'utf8'),
    cipher.final(),
    cipher.getAuthTag()
  ]).toString('base64')
}

it('opens a standard export with the default source password when the input is empty', async () => {
  const { readMRemoteNgPasswords } = await import('../store/mRemoteNgPasswords')
  const payload = encryptedPassword('fixture password', 'mR3m')
  const decoded = await readMRemoteNgPasswords(new Set([payload]), '', 1000, () => false)
  expect(decoded.get(payload)).toBe('fixture password')
})

it('stores imported and inherited passwords only in the master-password vault', async () => {
  const terminalDeckMaster = 'TerminalDeck test master password'
  const mRemoteNgPassword = 'Пароль экспорта 123'
  const hostPassword = 'host credential with trailing whitespace '
  const gatewayPassword = '\uFEFFtest gateway credential'
  const hostPayload = encryptedPassword(hostPassword, mRemoteNgPassword)
  const gatewayPayload = encryptedPassword(gatewayPassword, mRemoteNgPassword)
  mocks.path = mkdtempSync(join(tmpdir(), 'terminaldeck-mremote-passwords-'))
  const xmlPath = join(mocks.path, 'connections.xml')
  const sessionsPath = join(mocks.path, 'sessions.json')
  const vaultPath = join(mocks.path, 'vault.json')
  const { registerMRemoteNgImportHandlers } = await import('./mRemoteNgImport')
  const { sessionStore } = await import('../store/SessionStore')
  const { vault } = await import('../vault/Vault')
  try {
    await vault.create(terminalDeckMaster)
    writeFileSync(
      xmlPath,
      `<Connections EncryptionEngine="AES" BlockCipherMode="GCM" KdfIterations="1000">
      <Node Type="Container" Name="Desktops" Password="${hostPayload}">
        <Node Type="Connection" Protocol="RDP" Hostname="desktop.example.test" Username="admin" InheritPassword="True"
          RDGatewayUsageMethod="Always" RDGatewayHostname="gateway.example.test" RDGatewayUseConnectionCredentials="No"
          RDGatewayUsername="operator" RDGatewayPassword="${gatewayPayload}" />
      </Node>
    </Connections>`
    )
    registerMRemoteNgImportHandlers()
    const event = { sender: { isDestroyed: () => false } }
    const previewFile = async (): Promise<MRemoteNgImportPreview> =>
      (await mocks.handlers.get(IPC.mRemoteNgPreview)!(event)) as MRemoteNgImportPreview
    const save = async (
      preview: MRemoteNgImportPreview,
      password?: string
    ): Promise<MRemoteNgImportResult> =>
      (await mocks.handlers.get(IPC.mRemoteNgSave)!(
        event,
        preview.token,
        preview.hosts.map(({ id }) => id),
        password
      )) as MRemoteNgImportResult

    const first = await previewFile()
    expect(first.passwordFormat).toBe('supported')
    expect(first.hosts[0]).toMatchObject({ hasPasswords: true, passwordOnly: false })
    expect(JSON.stringify(first)).not.toContain(hostPayload)
    expect(JSON.stringify(first)).not.toContain(gatewayPayload)
    expect(await save(first)).toEqual({ imported: 1, passwords: 0 })
    expect(vault.allSecrets()).toEqual({})

    const retry = await previewFile()
    expect(retry.hosts[0]).toMatchObject({ hasPasswords: true, passwordOnly: true })
    expect(await save(retry, terminalDeckMaster)).toHaveProperty('error')
    expect(vault.allSecrets()).toEqual({})
    vault.lock()
    expect(await save(retry, mRemoteNgPassword)).toEqual({
      error: 'Unlock the TerminalDeck vault to import passwords.'
    })
    await vault.unlock(terminalDeckMaster)

    const failSave = vi.spyOn(sessionStore, 'saveMany').mockImplementationOnce(() => {
      throw new Error('write failed')
    })
    await expect(save(retry, mRemoteNgPassword)).rejects.toThrow('write failed')
    expect(vault.allSecrets()).toEqual({})
    failSave.mockRestore()

    expect(await save(retry, mRemoteNgPassword)).toEqual({ imported: 0, passwords: 2 })
    const [profile] = sessionStore.getAll().sessions
    expect(profile.secretRef).toBeTruthy()
    expect(profile.gatewaySecretRef).toBeTruthy()
    for (const file of [sessionsPath, vaultPath]) {
      const onDisk = readFileSync(file, 'utf8')
      for (const secret of [
        hostPassword,
        gatewayPassword,
        mRemoteNgPassword,
        hostPayload,
        gatewayPayload
      ]) {
        expect(onDisk).not.toContain(secret)
      }
    }

    expect((await previewFile()).hosts).toEqual([])
    vault.lock()
    expect(() => vault.getSecret(profile.secretRef!)).toThrow(/locked/i)
    await expect(vault.unlock(mRemoteNgPassword)).rejects.toThrow()
    await vault.unlock(terminalDeckMaster)
    expect(vault.getSecret(profile.secretRef!)).toBe(hostPassword)
    expect(vault.getSecret(profile.gatewaySecretRef!)).toBe(gatewayPassword)
  } finally {
    vault.lock()
    for (const file of [xmlPath, sessionsPath, vaultPath]) rmSync(file, { force: true })
    rmdirSync(mocks.path)
  }
})
