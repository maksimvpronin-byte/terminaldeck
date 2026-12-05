import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { Client, Server, utils } from 'ssh2'
import { spawn, execFileSync } from 'child_process'
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs'
import { tmpdir } from 'os'
import { join } from 'path'
import { pipeline } from 'stream/promises'
import { Readable, Writable } from 'stream'
import { ScpShell, parseShellStats, shellQuote } from './ScpShell'

const container = process.env.TD_SCP_CONTAINER
const canRun = process.platform !== 'win32'

describe('checking a shell replacement before committing it', () => {
  function replacement() {
    const shell = new ScpShell({} as Client, 'env')
    vi.spyOn(shell, 'statPath').mockResolvedValue({
      isDirectory: false,
      isSymlink: false
    } as Awaited<ReturnType<ScpShell['statPath']>>)
    const capture = vi
      .spyOn(shell as unknown as { capture: (command: string) => Promise<Buffer> }, 'capture')
      .mockResolvedValue(Buffer.from('moved'))
    return { shell, capture }
  }

  it.each(['destination', 'parent'] as const)(
    'keeps the old file when the %s changes during transfer',
    async (what) => {
      const { shell, capture } = replacement()
      let written = false
      const check = async (): Promise<void> => {
        if (written) throw new Error('changed during transfer')
      }
      await expect(
        shell.replace(
          '/srv/file',
          async () => {
            written = true
          },
          what === 'destination' ? check : undefined,
          what === 'parent' ? check : undefined
        )
      ).rejects.toThrow('changed during transfer')
      expect(written).toBe(true)
      expect(capture.mock.calls.some(([cmd]) => cmd.includes('mv '))).toBe(false)
      expect(capture.mock.calls.some(([cmd]) => cmd.startsWith('rm -f -- '))).toBe(true)
    }
  )

  it('refuses a destination link in a planned transfer before writing through it', async () => {
    const { shell, capture } = replacement()
    vi.mocked(shell.statPath).mockResolvedValueOnce({
      isDirectory: false,
      isSymlink: true
    } as Awaited<ReturnType<ScpShell['statPath']>>)
    const write = vi.fn()
    await expect(shell.replace('/srv/file', write, async () => undefined)).rejects.toThrow(/link/)
    expect(write).not.toHaveBeenCalled()
    expect(capture).not.toHaveBeenCalled()
  })

  it('still follows a link for a direct editor save', async () => {
    const { shell, capture } = replacement()
    vi.mocked(shell.statPath).mockResolvedValueOnce({
      isDirectory: false,
      isSymlink: true
    } as Awaited<ReturnType<ScpShell['statPath']>>)
    capture.mockResolvedValueOnce(Buffer.from('/srv/actual\0'))
    await shell.replace('/srv/link', async () => undefined)
    expect(capture.mock.calls.at(-1)?.[0]).toContain("'/srv/actual'")
  })
})

/* A new file takes its source's mode; it was 0644 whatever the source. */
describe('uploading a new file through the shell', () => {
  it.skipIf(process.platform === 'win32')('gives it the source’s mode', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'td-scp-mode-'))
    const secret = join(dir, 'pgpass')
    writeFileSync(secret, 'secret')
    chmodSync(secret, 0o600)
    const shell = new ScpShell({} as Client, 'env')
    vi.spyOn(shell, 'statPath').mockResolvedValue(null)
    vi.spyOn(shell, 'replace').mockImplementation(async (path, write) => write(path))
    const modes: string[] = []
    vi.spyOn(shell, 'createWriteStream').mockImplementation((_path, _size, mode) => {
      modes.push(mode ?? '')
      return new Writable({ write: (_chunk, _encoding, done) => done() })
    })
    await shell.upload(secret, '/srv/.pgpass')
    expect(modes).toEqual(['0600'])
    rmSync(dir, { recursive: true, force: true })
  })
})

/* The search runs find under a UTF-8 locale; see ScpShell.find. */
describe('searching through the shell', () => {
  it('folds case beyond Latin letters', async () => {
    const shell = new ScpShell({} as Client, 'env')
    const capture = vi
      .spyOn(shell as unknown as { capture: (command: string) => Promise<Buffer> }, 'capture')
      .mockResolvedValueOnce(Buffer.from('/srv\0'))
      .mockResolvedValueOnce(Buffer.alloc(0))
    await shell.find('/srv', '*отчёт*', 10)
    expect(capture.mock.calls[1][0]).toMatch(/^LC_ALL=C\.UTF-8 find /)
  })
})

describe('shell metadata', () => {
  it('keeps spaces, quotes and newlines in file names and special mode bits', () => {
    const [entry] = parseShellStats(
      Buffer.from(
        "/tmp/a 'b\nc\0" + '81ed\0' + '7\0' + '123\0' + '1000\0' + '1001\0' + 'ivan\0' + 'dev\0'
      )
    )
    expect(entry.name).toBe("a 'b\nc")
    expect(entry.permissions).toBe('755')
    expect(entry.size).toBe(7)
  })
  it('shows owner and group by name, and by number when the server has no name', () => {
    const [named, orphan] = parseShellStats(
      Buffer.from(
        '/srv/a\0' +
          '81a4\0' +
          '1\0' +
          '0\0' +
          '26\0' +
          '26\0' +
          'postgres\0' +
          'postgres\0' +
          '/srv/b\0' +
          '81a4\0' +
          '1\0' +
          '0\0' +
          '4242\0' +
          '26\0' +
          'UNKNOWN\0' +
          'postgres\0'
      )
    )
    expect(named).toMatchObject({ owner: 'postgres', group: 'postgres' })
    expect(orphan).toMatchObject({ owner: '4242', group: 'postgres' })
  })
  it('rejects banners, incomplete records and NUL paths', () => {
    expect(() => parseShellStats(Buffer.from('welcome'))).toThrow()
    expect(() => shellQuote('a\0b')).toThrow()
    expect(shellQuote("a'$(touch /tmp/no)")).toBe("'a'\"'\"'$(touch /tmp/no)'")
  })
})

/** Real SSH command channels and the system SCP binary, no SFTP subsystem. */
describe.skipIf(!canRun)('SCP over SSH', () => {
  const local = mkdtempSync(join(tmpdir(), 'td-scp-'))
  let server: Server
  let client: Client
  let shell: ScpShell
  let root: string
  beforeAll(async () => {
    const keys = utils.generateKeyPairSync('ed25519')
    server = new Server({ hostKeys: [keys.private] }, (connection) => {
      connection
        .on('authentication', (ctx) => ctx.accept())
        .on('ready', () => {
          connection.on('session', (accept) => {
            const session = accept()
            session.on('exec', (acceptExec, _reject, info) => {
              const channel = acceptExec()
              const child = container
                ? spawn('docker', [
                    'exec',
                    '-i',
                    '-u',
                    'tester',
                    container,
                    'sh',
                    '-c',
                    info.command
                  ])
                : spawn('sh', ['-c', info.command])
              channel.pipe(child.stdin)
              child.stdout.pipe(channel, { end: false })
              child.stderr.pipe(channel.stderr, { end: false })
              child.stdin.on('error', () => undefined)
              child.on('close', (code) => {
                channel.exit(code ?? 1)
                channel.end()
              })
              channel.on('close', () => child.kill())
            })
          })
        })
    })
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    client = new Client()
    await new Promise<void>((resolve, reject) => {
      client
        .on('ready', resolve)
        .on('error', reject)
        .connect({
          host: '127.0.0.1',
          port: (server.address() as { port: number }).port,
          username: 'tester',
          password: 'test'
        })
    })
    shell = new ScpShell(client, container ? 'sudo -n -i -u postgres' : 'env')
    root = container ? `/srv/private/test-${Date.now()}` : local
    if (container) execFileSync('docker', ['exec', '-u', 'postgres', container, 'mkdir', root])
  })
  afterAll(async () => {
    shell?.close()
    client?.end()
    await new Promise<void>((resolve) => server?.close(() => resolve()))
    if (container && root)
      execFileSync('docker', ['exec', '-u', 'postgres', container, 'rm', '-rf', '--', root])
    rmSync(local, { recursive: true, force: true })
  })

  it('streams binary data and empty files in both directions', async () => {
    for (const data of [
      Buffer.alloc(0),
      Buffer.from(Array.from({ length: 180_000 }, (_, i) => i % 256))
    ]) {
      const path = `${root}/binary '☃.bin`
      await pipeline(Readable.from([data]), shell.createWriteStream(path, data.length))
      const chunks: Buffer[] = []
      for await (const chunk of shell.createReadStream(path)) chunks.push(Buffer.from(chunk))
      expect(Buffer.concat(chunks)).toEqual(data)
    }
  }, 30_000)

  it('rejects a cancelled transfer and closes the command channels', async () => {
    const cancelled = new ScpShell(client, container ? 'sudo -n -i -u postgres' : 'env')
    const read = cancelled.createReadStream(`${root}/binary '☃.bin`)
    read.once('data', () => cancelled.close())
    await expect(
      (async () => {
        for await (const chunk of read) void chunk
      })()
    ).rejects.toThrow()
  })

  it('rejects shell banners instead of treating them as file content', async () => {
    const noisy = new ScpShell(client, "printf 'banner\\n'; env")
    const read = noisy.createReadStream(`${root}/binary '☃.bin`)
    await expect(
      (async () => {
        for await (const chunk of read) void chunk
      })()
    ).rejects.toThrow(/header/)
    noisy.close()
  })

  it('rejects missing sources and destination errors', async () => {
    await expect(
      pipeline(
        shell.createReadStream(`${root}/missing`),
        new (await import('stream')).PassThrough()
      )
    ).rejects.toThrow()
    await expect(
      pipeline(Readable.from(['x']), shell.createWriteStream(`${root}/missing/child`, 1))
    ).rejects.toThrow()
  })

  it('rejects a source whose advertised size changes', async () => {
    await expect(
      pipeline(Readable.from(['too long']), shell.createWriteStream(`${root}/changed`, 1))
    ).rejects.toThrow('grew')
    await expect(
      pipeline(Readable.from(['x']), shell.createWriteStream(`${root}/short`, 2))
    ).rejects.toThrow('size changed')
  })

  it.skipIf(!container && process.platform !== 'linux')(
    'finds files by name in a folder and every folder under it, up to a limit',
    async () => {
      const dir = `${root}/search`
      await shell.mkdir(dir)
      await shell.mkdir(`${dir}/a`)
      await shell.mkdir(`${dir}/a/b`)
      const source = join(local, 'search-source')
      writeFileSync(source, 'x')
      for (const name of ['a/b/Deep.LOG', "top '$(x).log", 'other.txt']) {
        await shell.upload(source, `${dir}/${name}`)
      }

      const found = await shell.find(dir, '*.log', 10)
      expect(found.root).toBe(dir)
      expect(found.truncated).toBe(false)
      expect(found.entries.map((e) => e.path).sort()).toEqual([
        `${dir}/a/b/Deep.LOG`,
        `${dir}/top '$(x).log`
      ])

      // Case folded beyond Latin: under the C locale `отчёт` missed Отчёт.txt.
      await shell.upload(source, `${dir}/Отчёт.txt`)
      expect((await shell.find(dir, '*отчёт*', 10)).entries.map((e) => e.name)).toEqual([
        'Отчёт.txt'
      ])

      const cut = await shell.find(dir, '*', 2)
      expect(cut.entries).toHaveLength(2)
      expect(cut.truncated).toBe(true)
    },
    30_000
  )

  it.skipIf(!container && process.platform !== 'linux')(
    'lists, resolves, renames, transfers and deletes using the configured identity',
    async () => {
      const name = "folder ' $(touch SHOULD_NOT_EXIST)\nname"
      const dir = `${root}/${name}`
      await shell.mkdir(dir)
      expect(await shell.realpath(dir)).toBe(dir)
      await shell.mkdir(`${dir}/nested`)
      const source = join(local, 'source')
      const destination = join(local, 'download')
      writeFileSync(source, 'hello\0binary')
      await shell.upload(source, `${dir}/data`)
      await shell.download(`${dir}/data`, destination)
      expect(readFileSync(destination)).toEqual(readFileSync(source))
      await shell.rename(`${dir}/data`, `${dir}/renamed`)
      const replacement = Buffer.from('replacement must stay separate')
      writeFileSync(source, replacement)
      await shell.upload(source, `${dir}/data`)
      // GNU mv versions differ in the diagnostic and exit status for -n.
      // The contract is a rejected rename with both files left intact.
      await expect(shell.rename(`${dir}/data`, `${dir}/renamed`)).rejects.toThrow()
      for (const [name, expected] of [
        ['data', replacement],
        ['renamed', Buffer.from('hello\0binary')]
      ] as const) {
        const chunks: Buffer[] = []
        for await (const chunk of shell.createReadStream(`${dir}/${name}`)) {
          chunks.push(Buffer.from(chunk))
        }
        expect(Buffer.concat(chunks)).toEqual(expected)
      }
      await shell.remove(`${dir}/data`, false)
      expect((await shell.list(dir)).map((e) => e.name).sort()).toEqual(['nested', 'renamed'])
      expect(await shell.statPath(`${dir}/missing`)).toBeNull()
      await shell.remove(`${dir}/renamed`, false)
      await shell.remove(`${dir}/nested`, true)
      await shell.remove(dir, true)
      if (container) {
        const special = `${root}/link-target`
        execFileSync('docker', [
          'exec',
          '-u',
          'postgres',
          container,
          'sh',
          '-c',
          `printf test > '${special}'; chmod 640 '${special}'; ln -s '${special}' '${root}/link'`
        ])
        await shell.upload(source, `${root}/link`)
        expect((await shell.statPath(special))?.permissions).toBe('640')
        expect((await shell.statPath(`${root}/link`))?.isSymlink).toBe(true)
        await shell.remove(`${root}/link`, false)
        expect(await shell.statPath(special)).not.toBeNull()
        expect(
          execFileSync('docker', ['exec', container, 'stat', '-c', '%U', `${root}/binary '☃.bin`], {
            encoding: 'utf8'
          }).trim()
        ).toBe('postgres')
      }
    },
    30_000
  )

  it.skipIf(!container)(
    'denies access as the login user and refuses disallowed sudo without fallback',
    async () => {
      const login = new ScpShell(client, 'env')
      const denied = new ScpShell(client, 'sudo -n -i -u root')
      await expect(login.list(root)).rejects.toThrow(/Permission denied/)
      await expect(denied.list(root)).rejects.toThrow(/sudo|password|allowed/)
      login.close()
      denied.close()
    }
  )
})
