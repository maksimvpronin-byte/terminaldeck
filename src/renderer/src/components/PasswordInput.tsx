import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode
} from 'react'
import type { SavedSecretTarget } from '../../../shared/savedSecret'
import { useT } from '../i18n'
import { useStore } from '../state/store'
import { EyeIcon, EyeOffIcon } from './icons'

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** Omit when the form already provides a label linked by id or aria-label. */
  label?: ReactNode
  /** The saved field to reveal when the edit is still blank. */
  savedSecret?: SavedSecretTarget
}

type SavedView = { status: 'loading' | 'unavailable' } | { status: 'shown'; secret: string }

/** Shows the contents of this field without moving its caret or submitting the form. */
export default function PasswordInput({
  label,
  savedSecret,
  id,
  value,
  disabled,
  onChange,
  ...props
}: PasswordInputProps): JSX.Element {
  const t = useT()
  const generatedId = useId()
  const inputId = id ?? generatedId
  const labelId = label === undefined ? undefined : `${inputId}-label`
  const [shown, setShown] = useState(false)
  const [savedView, setSavedView] = useState<SavedView>()
  const request = useRef<symbol>()
  const { scope, id: savedId, field: savedField } = savedSecret ?? {}
  const vaultLocked = useStore((state) => Boolean(savedSecret && state.vaultLocked))
  const input = useRef<HTMLInputElement>(null)
  const selection = useRef<{
    start: number
    end: number
    direction?: 'forward' | 'backward' | 'none'
  }>()
  const displayedSecret =
    !vaultLocked && savedView?.status === 'shown' ? savedView.secret : undefined
  const visible = shown || displayedSecret !== undefined
  const action =
    visible || savedView?.status === 'loading' ? t('Hide password') : t('Show password')

  useEffect(() => {
    if (value === '') setShown(false)
  }, [value])

  useLayoutEffect(() => {
    setSavedView(undefined)
    if (vaultLocked) setShown(false)
    return () => {
      request.current = undefined
    }
  }, [scope, savedId, savedField, value, vaultLocked])

  useLayoutEffect(() => {
    const range = selection.current
    selection.current = undefined
    if (range) input.current?.setSelectionRange(range.start, range.end, range.direction)
  }, [visible])

  async function revealSaved(target: SavedSecretTarget): Promise<void> {
    const id = Symbol()
    request.current = id
    setSavedView({ status: 'loading' })
    try {
      const secret = await window.td.vault.revealSavedSecret(target)
      if (id !== request.current) return
      setSavedView(secret === undefined ? { status: 'unavailable' } : { status: 'shown', secret })
    } catch {
      if (id === request.current) setSavedView({ status: 'unavailable' })
    }
  }

  function toggle(): void {
    const field = input.current
    if (savedView?.status === 'loading' || displayedSecret !== undefined) {
      request.current = undefined
      setSavedView(undefined)
      return
    }
    if (!shown && savedSecret && field?.value === '' && !vaultLocked) {
      void revealSaved(savedSecret)
      return
    }
    if (field && field.selectionStart !== null && field.selectionEnd !== null) {
      selection.current = {
        start: field.selectionStart,
        end: field.selectionEnd,
        direction: field.selectionDirection ?? undefined
      }
    }
    setShown((visible) => !visible)
  }

  const control = (
    <span className="password-input">
      <input
        {...props}
        ref={input}
        id={inputId}
        value={displayedSecret ?? value}
        readOnly={props.readOnly || displayedSecret !== undefined}
        disabled={disabled}
        type={visible ? 'text' : 'password'}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        onChange={(e) => {
          if (e.currentTarget.value === '') setShown(false)
          onChange?.(e)
        }}
      />
      <button
        type="button"
        className="password-eye"
        disabled={disabled || vaultLocked}
        aria-label={action}
        aria-controls={inputId}
        aria-describedby={labelId}
        aria-busy={savedView?.status === 'loading' || undefined}
        data-shown={visible || undefined}
        title={action}
        onMouseDown={(e) => e.preventDefault()}
        onClick={toggle}
      >
        {visible ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </span>
  )

  const unavailable = savedView?.status === 'unavailable'
  if (label === undefined && !unavailable) return control
  return (
    <div className="password-field">
      {label !== undefined && (
        <label id={labelId} htmlFor={inputId}>
          {label}
        </label>
      )}
      {control}
      {unavailable && (
        <span className="error-text" role="alert">
          {t('Could not show the saved password.')}
        </span>
      )}
    </div>
  )
}
