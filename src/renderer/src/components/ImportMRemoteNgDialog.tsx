import { useMemo, useState } from 'react'
import type { MRemoteNgImportPreview } from '../../../shared/mRemoteNgImport'
import { traitsOf } from '../../../shared/protocols'
import { useT } from '../i18n'
import { useStore } from '../state/store'
import ModalBackdrop from './ModalBackdrop'

export default function ImportMRemoteNgDialog({ onClose }: { onClose: () => void }): JSX.Element {
  const t = useT()
  const loadStore = useStore((state) => state.loadStore)
  const [preview, setPreview] = useState<MRemoteNgImportPreview | null>(null)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<{ imported: number; passwords: number } | null>(null)
  const [includePasswords, setIncludePasswords] = useState(false)
  const [sourcePassword, setSourcePassword] = useState('')
  const selectedHosts = (preview?.hosts ?? []).filter(
    (host) => selected.has(host.id) && (includePasswords || !host.passwordOnly)
  )
  const savePasswords = includePasswords && selectedHosts.some((host) => host.hasPasswords)

  const visible = useMemo(() => {
    const filter = query.trim().toLowerCase()
    return (preview?.hosts ?? []).filter((host) =>
      [host.name, host.host, host.username, host.protocol, ...host.folders].some((part) =>
        part?.toLowerCase().includes(filter)
      )
    )
  }, [preview, query])

  async function chooseFile(): Promise<void> {
    setBusy(true)
    setError(null)
    try {
      const result = await window.td.importer.previewMRemoteNg()
      if (!result) return
      if ('error' in result) {
        setError(t(result.error))
        return
      }
      setPreview(result)
      setSelected(new Set(result.hosts.map((host) => host.id)))
      setQuery('')
      setIncludePasswords(false)
      setSourcePassword('')
    } catch {
      setError(t('Could not read the mRemoteNG XML file.'))
    } finally {
      setBusy(false)
    }
  }

  async function save(): Promise<void> {
    if (!preview || !selectedHosts.length) return
    setBusy(true)
    setError(null)
    try {
      const result = await window.td.importer.saveMRemoteNg(
        preview.token,
        selectedHosts.map((host) => host.id),
        savePasswords ? sourcePassword : undefined
      )
      if ('error' in result) {
        setError(t(result.error))
        return
      }
      await loadStore()
      setOutcome(result)
      setSourcePassword('')
    } catch {
      setError(t('Could not save the imported hosts.'))
    } finally {
      setBusy(false)
    }
  }

  function toggle(id: string): void {
    setSelected((current) => {
      const next = new Set(current)
      if (!next.delete(id)) next.add(id)
      return next
    })
  }

  return (
    <ModalBackdrop onClose={() => !busy && onClose()}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mremoteng-import-title"
      >
        <h2 id="mremoteng-import-title">{t('Import from mRemoteNG XML')}</h2>
        {outcome === null && (
          <>
            <p>{t('Import SSH and RDP hosts with their folders.')}</p>
            <div>
              <button type="button" onClick={chooseFile} disabled={busy}>
                {t('Choose XML…')}
              </button>{' '}
              {preview?.fileName}
            </div>
            {preview && (
              <>
                {preview.hosts.length === 0 && <p>{t('No new SSH or RDP hosts to import.')}</p>}
                {preview.alreadySaved > 0 && (
                  <div>{t('Already imported: {count}', { count: preview.alreadySaved })}</div>
                )}
                {preview.unsupported > 0 && (
                  <div>
                    {t('Skipped unsupported protocols or connection settings: {count}', {
                      count: preview.unsupported
                    })}
                  </div>
                )}
                {preview.invalid > 0 && (
                  <div>
                    {t('Skipped invalid hosts or ports: {count}', { count: preview.invalid })}
                  </div>
                )}
                {preview.passwordFormat === 'unsupported' && (
                  <p>{t('This mRemoteNG password encryption format is not supported.')}</p>
                )}
                {preview.passwordFormat === 'supported' && (
                  <>
                    <label className="import-row">
                      <input
                        type="checkbox"
                        checked={includePasswords}
                        disabled={busy}
                        onChange={(event) => {
                          setIncludePasswords(event.target.checked)
                          if (!event.target.checked) setSourcePassword('')
                        }}
                      />
                      {t('Import passwords into the TerminalDeck vault')}
                    </label>
                    {savePasswords && (
                      <label>
                        {t('mRemoteNG export password')}
                        <input
                          type="password"
                          autoComplete="off"
                          value={sourcePassword}
                          disabled={busy}
                          onChange={(event) => setSourcePassword(event.target.value)}
                        />
                        <small>
                          {t('Leave blank if you used the default mRemoteNG password.')}
                        </small>
                      </label>
                    )}
                  </>
                )}
                {preview.hosts.length > 0 && (
                  <>
                    <input
                      type="search"
                      aria-label={t('Filter hosts and groups…')}
                      placeholder={t('Filter hosts and groups…')}
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                    />
                    <div>
                      <button
                        type="button"
                        disabled={busy || selected.size === preview.hosts.length}
                        onClick={() => setSelected(new Set(preview.hosts.map((host) => host.id)))}
                      >
                        {t('Select all')}
                      </button>{' '}
                      <button
                        type="button"
                        disabled={busy || !selected.size}
                        onClick={() => setSelected(new Set())}
                      >
                        {t('Clear selection')}
                      </button>
                    </div>
                    <div className="import-list">
                      {visible.length === 0 && <div>{t('No hosts match the filter.')}</div>}
                      {visible.map((host) => {
                        const address = host.host.includes(':') ? `[${host.host}]` : host.host
                        const login = host.username ? `${host.username}@` : ''
                        const detail = `${traitsOf(host.protocol).label} · ${login}${address}:${host.port}`
                        return (
                          <label className="import-row" key={host.id}>
                            <input
                              type="checkbox"
                              checked={
                                selected.has(host.id) && (!host.passwordOnly || includePasswords)
                              }
                              disabled={busy || (host.passwordOnly && !includePasswords)}
                              onChange={() => toggle(host.id)}
                            />
                            <span>{[...host.folders, host.name].join(' / ')}</span>
                            {host.passwordOnly && <small>{t('Add missing passwords')}</small>}
                            <span className="import-detail" title={detail}>
                              {detail}
                            </span>
                          </label>
                        )
                      })}
                    </div>
                  </>
                )}
              </>
            )}
          </>
        )}
        {error && (
          <p className="error-text" role="alert">
            {error}
          </p>
        )}
        {outcome && (
          <div role="status">
            {t('Imported hosts: {count}', { count: outcome.imported })}
            {outcome.passwords > 0 && (
              <div>{t('Passwords saved in the vault: {count}', { count: outcome.passwords })}</div>
            )}
          </div>
        )}
        <div className="modal-actions">
          <button type="button" onClick={onClose} disabled={busy}>
            {t(outcome === null ? 'Cancel' : 'Close')}
          </button>
          {outcome === null && (
            <button
              type="button"
              className="primary"
              onClick={save}
              disabled={busy || !selectedHosts.length}
            >
              {t('Import')} {selectedHosts.length > 0 ? `(${selectedHosts.length})` : ''}
            </button>
          )}
        </div>
      </div>
    </ModalBackdrop>
  )
}
