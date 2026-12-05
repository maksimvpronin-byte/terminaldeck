import { dirname } from 'path'
import { readFileSync } from 'fs'
import { userInfo } from 'os'
import { parse } from 'yaml'
import { parseAnsibleInventories, type InventoryDocument, type ParsedInventory } from './ansible'
import { readVarsFor, resolveInventoryFiles } from './files'

export interface InventoryRead {
  dir: string
  paths: string[]
  sourceId: string
  prefix: 'inv' | 'git'
  rootId: string
}

/**
 * This machine's account name, which a login in the inventory may ask for.
 * `userInfo` throws for an account the system keeps no entry for — a bare uid
 * in a container — and that is no reason to lose the whole inventory: such a
 * login is then skipped like any other template.
 */
function localUser(): string {
  try {
    return userInfo().username
  } catch {
    return ''
  }
}

/** Runs in the inventory worker, including filesystem reads and YAML parsing. */
export function readInventory(request: InventoryRead): ParsedInventory & { files: string[] } {
  const files = resolveInventoryFiles(request.dir, request.paths)
  const vars = new Map<string, ReturnType<typeof readVarsFor>>()
  // Every file at once: a group defined in one and given its vars in another is
  // one group to Ansible. See parseAnsibleInventories.
  const docs: InventoryDocument[] = files.map((file) => {
    const base = dirname(file)
    return {
      doc: parse(readFileSync(file, 'utf8')),
      varsFrom: base,
      lookupVars: (kind, name) => {
        const key = JSON.stringify([base, kind, name])
        if (!vars.has(key))
          vars.set(
            key,
            readVarsFor(request.dir, base, kind === 'group' ? 'group_vars' : 'host_vars', name)
          )
        return vars.get(key)!
      }
    }
  })
  const parsed = parseAnsibleInventories(docs, request.sourceId, request.prefix, localUser())
  return {
    files,
    groups: parsed.groups.map((group) => ({
      ...group,
      parentId: group.parentId ?? request.rootId
    })),
    hosts: parsed.hosts,
    memberships: parsed.memberships
  }
}
