// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { SessionProfile } from '../../../shared/types'
import { useStore } from '../state/store'
import SessionDialog from './SessionDialog'

it('reveals the existing host password without turning it into an edit', async () => {
  const host: SessionProfile = {
    id: 'host',
    name: 'Build host',
    host: 'build.example.test',
    groupId: null,
    username: 'builder',
    authMethod: 'password',
    secretRef: 'host-ref',
    tags: [],
    logToFile: false,
    portForwards: [],
    createdAt: 0,
    updatedAt: 0
  }
  const save = vi.fn().mockResolvedValue(host)
  const reveal = vi.fn().mockResolvedValue('saved host password')
  window.td.vault.revealSavedSecret = reveal
  useStore.setState({ upsertSession: save, vaultLocked: false })
  const user = userEvent.setup()

  render(<SessionDialog initial={host} onClose={() => {}} />)
  await user.click(screen.getByRole('button', { name: 'Sign-in' }))
  const password = screen.getByLabelText(/^Password /)
  expect(password).toHaveValue('')
  expect(reveal).not.toHaveBeenCalled()

  await user.click(screen.getByRole('button', { name: 'Show password' }))
  expect(reveal).toHaveBeenCalledWith({ scope: 'session', id: 'host', field: 'secretRef' })
  expect(password).toHaveValue('saved host password')
  expect(password).toHaveAttribute('readonly')
  expect(password).toHaveAttribute('type', 'text')

  await user.click(screen.getByRole('button', { name: 'Save' }))
  await waitFor(() => expect(save).toHaveBeenCalledOnce())
  expect(save.mock.calls[0][0]).toMatchObject({ secretRef: 'host-ref' })
  expect(save.mock.calls[0][1]).toBeUndefined()
})
