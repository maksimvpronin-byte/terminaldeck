import { createHash } from 'node:crypto'
import { open } from 'node:fs/promises'
import { isIP } from 'node:net'
import { SaxesParser, type SaxesTagNS } from 'saxes'
import { authChain, defaultCredential, resolveAuth } from '../../shared/authResolution'
import { protocolOf as savedProtocolOf, traitsOf, type Protocol } from '../../shared/protocols'
import { resolveRdp, RDP_FALLBACK } from '../../shared/rdpResolution'
import type { MRemoteNgImportHost } from '../../shared/mRemoteNgImport'
import type {
  Credential,
  RdpDefaults,
  SessionGroup,
  SessionProfile,
  SessionStoreData
} from '../../shared/types'

const NAMESPACE = 'http://mremoteng.org'
const MAX_FILE_BYTES = 32 * 1024 * 1024
const ROOT: SessionGroup = { id: 'mremoteng-root', name: 'mRemoteNG', parentId: null }

const fields = {
  Protocol: 'Protocol',
  Port: 'Port',
  Username: 'Username',
  Password: 'Password',
  Domain: 'Domain',
  PuttySession: 'PuttySession',
  ConnectToConsole: 'UseConsoleSession',
  RDGatewayUsageMethod: 'RDGatewayUsageMethod',
  RDGatewayHostname: 'RDGatewayHostname',
  RDGatewayUseConnectionCredentials: 'RDGatewayUseConnectionCredentials',
  RDGatewayUsername: 'RDGatewayUsername',
  RDGatewayPassword: 'RDGatewayPassword',
  RDGatewayDomain: 'RDGatewayDomain'
} as const

type Properties = Partial<Record<keyof typeof fields, string>>

interface Folder {
  group: SessionGroup
  path: string[]
  properties: Properties
}

export type MRemoteNgPasswords = Partial<Record<'secretRef' | 'gatewaySecretRef', string>>

export interface MRemoteNgConnection {
  host: MRemoteNgImportHost
  groupId: string
  rdp: RdpDefaults
  passwords: MRemoteNgPasswords
}

export interface MRemoteNgDocument {
  groups: SessionGroup[]
  connections: MRemoteNgConnection[]
  invalid: number
  unsupported: number
  passwordIterations?: number
}

export class MRemoteNgImportError extends Error {}

const invalidXml = 'This file is not a valid mRemoteNG XML export.'
const oversizedXml = 'The mRemoteNG XML file is larger than 32 MB.'

function value(tag: SaxesTagNS, name: string): string | undefined {
  return tag.attributes[name]?.value.trim()
}

function enabled(raw: string | undefined): boolean {
  return raw?.toLowerCase() === 'true'
}

function readProperties(tag: SaxesTagNS, parent: Properties): Properties {
  const properties: Properties = {}
  for (const key of Object.keys(fields) as (keyof typeof fields)[]) {
    const inherited = enabled(value(tag, `Inherit${fields[key]}`)) ? parent[key] : undefined
    properties[key] = inherited ?? value(tag, key)
  }
  return properties
}

function protocolOf(raw: string | undefined): Protocol | undefined {
  switch (raw?.toLowerCase()) {
    case 'ssh':
    case 'ssh2':
      return 'ssh'
    case 'rdp':
      return 'rdp'
    default:
      return undefined
  }
}

function hostname(raw: string | undefined): string | undefined {
  if (!raw) return undefined
  const bare = raw.startsWith('[') && raw.endsWith(']') ? raw.slice(1, -1) : raw
  if (isIP(bare)) return bare
  if (/^[\p{L}\p{N}_][\p{L}\p{N}_.-]*$/u.test(raw)) return raw
  return undefined
}

function windowsLogin(username?: string, domain?: string): string | undefined {
  if (username && domain && !/[\\@]/.test(username)) return `${domain}\\${username}`
  return username || undefined
}

function rdpSettings(properties: Properties): RdpDefaults | undefined {
  const consoleSession = enabled(properties.ConnectToConsole)
  const usage = properties.RDGatewayUsageMethod?.toLowerCase()
  if (!usage || usage === 'never') return { consoleSession }

  // An unsupported gateway policy must not turn into a direct connection.
  const gatewayHost = hostname(properties.RDGatewayHostname)
  const sameLogin = properties.RDGatewayUseConnectionCredentials?.toLowerCase() || 'yes'
  if (usage !== 'always' || !gatewayHost || !['yes', 'no'].includes(sameLogin)) return undefined
  const gatewayUsername =
    sameLogin === 'no'
      ? windowsLogin(properties.RDGatewayUsername, properties.RDGatewayDomain)
      : undefined
  if (sameLogin === 'no' && !gatewayUsername) return undefined
  return { consoleSession, gatewayHost, gatewayUsername }
}

export function parseMRemoteNgXml(xml: string): MRemoteNgDocument {
  const document: MRemoteNgDocument = {
    groups: [ROOT],
    connections: [],
    invalid: 0,
    unsupported: 0
  }
  const stack: (Folder | null)[] = []
  const occurrences = new Map<string, number>()

  function nextId(kind: 'folder' | 'host', identity: unknown[]): string {
    // Source IDs can be repeated. A path and connection settings keep separate
    // entries distinct, including copies in the same folder.
    const digest = createHash('sha256').update(JSON.stringify(identity)).digest('hex')
    const id = `mremoteng-${kind}-${digest}`
    const occurrence = (occurrences.get(id) ?? 0) + 1
    occurrences.set(id, occurrence)
    return `${id}-${occurrence}`
  }

  const parser = new SaxesParser({ xmlns: true })
  parser.on('error', () => {
    throw new MRemoteNgImportError(invalidXml)
  })
  parser.on('doctype', () => {
    throw new MRemoteNgImportError('mRemoteNG XML exports with a document type cannot be imported.')
  })
  parser.on('opentag', (tag) => {
    if (stack.length === 0) {
      if (tag.local !== 'Connections' || (tag.uri !== '' && tag.uri !== NAMESPACE)) {
        throw new MRemoteNgImportError(invalidXml)
      }
      if (enabled(value(tag, 'FullFileEncryption'))) {
        throw new MRemoteNgImportError(
          'Export the connections from mRemoteNG without full-file encryption.'
        )
      }
      const rawIterations = value(tag, 'KdfIterations') ?? ''
      const iterations = Number(rawIterations)
      if (
        !value(tag, 'KeyProtection') &&
        value(tag, 'EncryptionEngine')?.toLowerCase() === 'aes' &&
        value(tag, 'BlockCipherMode')?.toLowerCase() === 'gcm' &&
        /^\d+$/.test(rawIterations) &&
        iterations >= 1000 &&
        iterations <= 2_000_000
      ) {
        document.passwordIterations = iterations
      }
      stack.push({ group: ROOT, path: [], properties: {} })
      return
    }
    if (stack.length > 64) throw new MRemoteNgImportError('The XML folder hierarchy is too deep.')

    const parent = stack[stack.length - 1]
    stack.push(null)
    if (!parent || tag.local !== 'Node' || (tag.uri !== '' && tag.uri !== NAMESPACE)) return

    const type = value(tag, 'Type')?.toLowerCase()
    const label = value(tag, 'Name')
    const properties = readProperties(tag, parent.properties)
    const groupId = parent.group.id
    if (type === 'container') {
      const name = label || 'mRemoteNG'
      const group = { id: nextId('folder', [groupId, name]), name, parentId: groupId }
      document.groups.push(group)
      stack[stack.length - 1] = { group, path: [...parent.path, name], properties }
      return
    }
    if (type !== 'connection') return

    const protocol = protocolOf(properties.Protocol)
    const putty = properties.PuttySession?.toLowerCase()
    const rdp = protocol === 'rdp' ? rdpSettings(properties) : {}
    if (!protocol || !rdp || (protocol === 'ssh' && putty && putty !== 'default settings')) {
      document.unsupported++
      return
    }
    const host = hostname(value(tag, 'Hostname'))
    const rawPort = properties.Port
    const port = rawPort ? Number(rawPort) : traitsOf(protocol).port
    if (!host || (rawPort && !/^\d+$/.test(rawPort)) || port < 1 || port > 65535) {
      document.invalid++
      return
    }
    const name = label || host
    const username =
      protocol === 'rdp'
        ? windowsLogin(properties.Username, properties.Domain)
        : properties.Username || undefined
    const id = nextId('host', [groupId, name, host.toLowerCase(), protocol, port, username, rdp])
    document.connections.push({
      host: { id, name, host, protocol, port, username, folders: parent.path },
      groupId,
      rdp,
      passwords: {
        secretRef: properties.Password || undefined,
        gatewaySecretRef: rdp.gatewayUsername
          ? properties.RDGatewayPassword || undefined
          : undefined
      }
    })
  })
  parser.on('closetag', () => stack.pop())
  parser.write(xml).close()
  return document
}

/** Match the current endpoint, account and route before adding a password to a saved host. */
export function availableMRemoteNgPasswords(
  connection: MRemoteNgConnection,
  saved: SessionProfile | undefined,
  groups: SessionGroup[],
  credentials: Credential[]
): MRemoteNgPasswords {
  const { host, passwords, rdp } = connection
  if (!saved || (!passwords.secretRef && !passwords.gatewaySecretRef)) return passwords
  if (
    savedProtocolOf(saved) !== host.protocol ||
    saved.host.toLowerCase() !== host.host.toLowerCase()
  )
    return {}

  const context = { protocol: host.protocol, credentials }
  const effective = resolveAuth(saved, saved.groupId, groups, context)
  if (
    effective.port !== host.port ||
    effective.username !== (host.username ?? '') ||
    effective.jumpHostId
  )
    return {}

  const desktop = host.protocol === 'rdp' ? resolveRdp(saved, saved.groupId, groups) : undefined
  if (
    desktop &&
    (desktop.gatewayHost !== rdp.gatewayHost ||
      desktop.gatewayUsername !== rdp.gatewayUsername ||
      (rdp.gatewayHost &&
        (desktop.gatewayPort !== RDP_FALLBACK.gatewayPort || desktop.gatewayBypassLocal)))
  )
    return {}

  const account = defaultCredential(authChain(saved, saved.groupId, groups, context), credentials)
  return {
    secretRef:
      effective.authMethod === 'password' && !effective.secretRef && !account && !saved.secretRef
        ? passwords.secretRef
        : undefined,
    gatewaySecretRef:
      !desktop?.gatewaySecretRef && !saved.gatewaySecretRef ? passwords.gatewaySecretRef : undefined
  }
}

export async function readMRemoteNgXml(path: string): Promise<MRemoteNgDocument> {
  const file = await open(path, 'r')
  try {
    const info = await file.stat()
    if (!info.isFile()) throw new MRemoteNgImportError(invalidXml)
    if (info.size > MAX_FILE_BYTES) throw new MRemoteNgImportError(oversizedXml)
    const bytes = await file.readFile()
    if (bytes.length > MAX_FILE_BYTES) throw new MRemoteNgImportError(oversizedXml)
    let xml: string
    try {
      const bom = bytes.readUInt16BE(0)
      const encoding = bom === 0xfffe ? 'utf-16le' : bom === 0xfeff ? 'utf-16be' : 'utf-8'
      xml = new TextDecoder(encoding, { fatal: true }).decode(bytes)
    } catch {
      throw new MRemoteNgImportError(invalidXml)
    }
    return parseMRemoteNgXml(xml)
  } finally {
    await file.close()
  }
}

export function planMRemoteNgImport(
  document: MRemoteNgDocument,
  chosen: ReadonlySet<string>,
  saved: SessionStoreData,
  now: number
): { groups: SessionGroup[]; sessions: SessionProfile[] } {
  const savedHosts = new Set(saved.sessions.map((host) => host.id))
  const savedGroups = new Set(saved.groups.map((group) => group.id))
  const groupsById = new Map(document.groups.map((group) => [group.id, group]))
  const needed = new Set<string>()
  const sessions: SessionProfile[] = []
  for (const { host, groupId, rdp } of document.connections) {
    if (!chosen.has(host.id) || savedHosts.has(host.id)) continue
    let ancestor = groupsById.get(groupId)
    while (ancestor && !savedGroups.has(ancestor.id) && !needed.has(ancestor.id)) {
      needed.add(ancestor.id)
      ancestor = ancestor.parentId ? groupsById.get(ancestor.parentId) : undefined
    }
    sessions.push({
      id: host.id,
      name: host.name,
      host: host.host,
      protocol: host.protocol,
      port: host.port,
      username: host.username,
      groupId,
      ...rdp,
      tags: ['mremoteng'],
      logToFile: false,
      portForwards: [],
      createdAt: now,
      updatedAt: now
    })
  }
  return { groups: document.groups.filter((group) => needed.has(group.id)), sessions }
}
