import { describe, expect, it } from 'vitest'
import type { SessionStoreData } from '../../shared/types'
import { parseMRemoteNgXml, planMRemoteNgImport } from './mRemoteNgImport'

const xml = (nodes: string): string =>
  `<mrng:Connections xmlns:mrng="http://mremoteng.org" FullFileEncryption="False">${nodes}</mrng:Connections>`

describe('mRemoteNG XML import', () => {
  it('imports nested folders, inherited connection settings, and repeated source IDs', () => {
    const input = xml(`
      <Node Type="Container" Name="Server &amp; desktop" Protocol="RDP" Port="3390" Username="alice" Domain="LAB" ConnectToConsole="True">
        <Node Type="Container" Name="Windows" InheritPort="True" InheritUsername="True" InheritDomain="True" InheritProtocol="True" InheritUseConsoleSession="True">
          <Node Type="Connection" Id="shared" Name="Desktop" Hostname="desktop.example.test" InheritProtocol="True" InheritPort="True" InheritUsername="True" InheritDomain="True" InheritUseConsoleSession="True" Password="sensitive password" PreExtApp="untrusted app" />
        </Node>
        <Node Type="Connection" Id="shared" Name="Shell" Protocol="SSH2" Hostname="[2001:db8::1]" Username="operator" />
        <Node Type="Connection" Id="shared" Name="Shell" Protocol="SSH2" Hostname="[2001:db8::1]" Username="operator" />
      </Node>`)
    const result = parseMRemoteNgXml(input)
    const [desktop, shell, copy] = result.connections

    expect(desktop.host).toMatchObject({
      name: 'Desktop',
      protocol: 'rdp',
      host: 'desktop.example.test',
      port: 3390,
      username: 'LAB\\alice',
      folders: ['Server & desktop', 'Windows']
    })
    expect(desktop.rdp.consoleSession).toBe(true)
    expect(shell.host).toMatchObject({
      protocol: 'ssh',
      host: '2001:db8::1',
      port: 22,
      username: 'operator'
    })
    expect(new Set([desktop.host.id, shell.host.id, copy.host.id]).size).toBe(3)
    expect(parseMRemoteNgXml(input)).toEqual(result)
    expect(desktop.passwords.secretRef).toBe('sensitive password')
    expect(JSON.stringify(result.connections.map(({ host }) => host))).not.toMatch(
      /sensitive password|untrusted app/
    )
  })

  it('keeps an explicit gateway and counts unsupported or malformed hosts separately', () => {
    const result = parseMRemoteNgXml(
      xml(`
      <Node Type="Connection" Protocol="RDP" Hostname="win.example.test" Domain="IGNORED" Username="alice@example.test"
        RDGatewayUsageMethod="Always" RDGatewayHostname="gateway.example.test" RDGatewayUseConnectionCredentials="No"
        RDGatewayDomain="LAB" RDGatewayUsername="gate-user" RDGatewayPassword="ignored password" />
      <Node Type="Connection" Protocol="RDP" Hostname="win.example.test" RDGatewayUsageMethod="Detect" />
      <Node Type="Connection" Protocol="VNC" Hostname="desktop.example.test" />
      <Node Type="Connection" Protocol="SSH1" Hostname="linux.example.test" />
      <Node Type="Connection" Protocol="SSH2" Hostname="linux.example.test" PuttySession="Custom profile" />
      <Node Type="Connection" Protocol="SSH2" Hostname="linux.example.test" Port="0" />
      <Node Type="Connection" Protocol="RDP" Port="3389" />`)
    )
    expect(result.connections).toHaveLength(1)
    expect(result.connections[0].host).toMatchObject({
      name: 'win.example.test',
      port: 3389,
      username: 'alice@example.test'
    })
    expect(result.connections[0].rdp).toEqual({
      consoleSession: false,
      gatewayHost: 'gateway.example.test',
      gatewayUsername: 'LAB\\gate-user'
    })
    expect(result.connections[0].passwords.gatewaySecretRef).toBe('ignored password')
    expect(result).toMatchObject({ unsupported: 4, invalid: 2 })
  })

  it('rejects malformed XML, a different format, a document type and a fully encrypted export', () => {
    expect(() => parseMRemoteNgXml('<Connections><Node></Connections>')).toThrow('valid mRemoteNG')
    expect(() => parseMRemoteNgXml('<Other/>')).toThrow('valid mRemoteNG')
    expect(() => parseMRemoteNgXml(`<!DOCTYPE Connections>${xml('')}`)).toThrow('document type')
    expect(() => parseMRemoteNgXml('<Connections FullFileEncryption="True"/>')).toThrow(
      'full-file encryption'
    )
  })

  it('writes only folders needed for the chosen hosts and skips already saved IDs on retry', () => {
    const document = parseMRemoteNgXml(
      xml(`
      <Node Type="Container" Name="Selected"><Node Type="Container" Name="Nested">
        <Node Type="Connection" Protocol="RDP" Hostname="selected.example.test" />
      </Node></Node>
      <Node Type="Container" Name="Unselected">
        <Node Type="Connection" Protocol="SSH2" Hostname="other.example.test" />
      </Node>`)
    )
    const chosen = new Set([document.connections[0].host.id])
    const empty: SessionStoreData = { version: 1, sessions: [], groups: [] }
    const plan = planMRemoteNgImport(document, chosen, empty, 100)
    expect(plan.groups.map((group) => group.name)).toEqual(['mRemoteNG', 'Selected', 'Nested'])
    expect(plan.groups[2].parentId).toBe(plan.groups[1].id)
    expect(plan.sessions[0]).toMatchObject({
      groupId: plan.groups[2].id,
      protocol: 'rdp',
      port: 3389,
      tags: ['mremoteng']
    })
    const edited: SessionStoreData = {
      version: 1,
      groups: plan.groups,
      sessions: [{ ...plan.sessions[0], name: 'Edited after import' }]
    }
    expect(planMRemoteNgImport(document, chosen, edited, 200)).toEqual({ groups: [], sessions: [] })
  })
})
