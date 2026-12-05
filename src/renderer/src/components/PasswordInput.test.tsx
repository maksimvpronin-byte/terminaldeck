// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useStore } from '../state/store'
import PasswordInput from './PasswordInput'

describe('a password field with an eye', () => {
  it('shows what was typed while asked, and hides it again', () => {
    render(<PasswordInput value="s3cret" onChange={() => {}} />)
    const field = screen.getByDisplayValue('s3cret') as HTMLInputElement
    expect(field.type).toBe('password')
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(field.type).toBe('text')
    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(field.type).toBe('password')
  })

  it('can be operated with the keyboard while the other field stays masked', async () => {
    const user = userEvent.setup()
    render(
      <>
        <PasswordInput label="Password" value="s3cret" onChange={() => {}} />
        <PasswordInput label="Confirm" value="s3cret" onChange={() => {}} />
      </>
    )
    const field = screen.getByLabelText('Password') as HTMLInputElement
    field.focus()
    await user.tab()
    expect(document.activeElement).toBe(screen.getAllByRole('button', { name: 'Show password' })[0])
    await user.keyboard(' ')
    expect(field.type).toBe('text')
    expect((screen.getByLabelText('Confirm') as HTMLInputElement).type).toBe('password')
  })

  it('leaves the caret and selection in the field when the eye is clicked', async () => {
    const user = userEvent.setup()
    render(<PasswordInput label="Password" value="s3cret" onChange={() => {}} />)
    const field = screen.getByLabelText('Password') as HTMLInputElement
    field.focus()
    field.setSelectionRange(1, 4)
    const eye = screen.getByRole('button', { name: 'Show password' })
    await user.click(eye)
    expect(document.activeElement).toBe(field)
    expect([field.selectionStart, field.selectionEnd]).toEqual([1, 4])
  })

  it('masks the field again when a form clears a revealed value', () => {
    const onChange = () => {}
    const { rerender } = render(<PasswordInput value="s3cret" onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }))
    rerender(<PasswordInput value="" onChange={onChange} />)
    rerender(<PasswordInput value="a new password" onChange={onChange} />)
    expect((screen.getByDisplayValue('a new password') as HTMLInputElement).type).toBe('password')
  })

  it('discards a saved password that arrives after the vault locks', async () => {
    let deliver = (_value: string): void => {}
    window.td.vault.revealSavedSecret = vi.fn(
      () => new Promise<string>((resolve) => (deliver = resolve))
    )
    useStore.setState({ vaultLocked: false })
    try {
      render(
        <PasswordInput
          label="Password"
          value=""
          onChange={() => {}}
          savedSecret={{ scope: 'session', id: 'host', field: 'secretRef' }}
        />
      )
      fireEvent.click(screen.getByRole('button', { name: 'Show password' }))
      act(() => useStore.setState({ vaultLocked: true }))
      await act(async () => deliver('saved password'))
      act(() => useStore.setState({ vaultLocked: false }))

      expect(screen.getByLabelText('Password')).toHaveValue('')
      expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')
      expect(screen.getByRole('button', { name: 'Show password' })).toBeEnabled()
    } finally {
      useStore.setState({ vaultLocked: false })
    }
  })
})
