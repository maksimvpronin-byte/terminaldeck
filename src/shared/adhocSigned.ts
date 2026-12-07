/**
 * The file the ad-hoc signing hook leaves inside a macOS bundle it had to sign
 * with nothing in particular, and the reason the updater has to know.
 *
 * Squirrel.Mac replaces the running application only when the new bundle's
 * signature satisfies the old one's designated requirement. Two ad-hoc
 * signatures share no identity — each is only its own hash — so the check can
 * never pass, whatever the two versions are. The download succeeds, the install
 * cannot, and the app has spent a hundred megabytes to say so.
 *
 * Written before `codesign` runs, so the signature covers it: a file added to
 * Contents/Resources afterwards breaks the very seal it is reporting.
 */
export const ADHOC_MARKER = 'adhoc-signed'
export const MSI_MARKER = 'msi-install'

/**
 * Whether a build can install an update over itself.
 *
 * Ad-hoc signed Mac builds must be replaced by hand. On Windows the updater
 * runs NSIS, so portable copies and Windows Installer installations also
 * need a download in their own format.
 */
export function canReplaceItself(
  platform: string,
  adhocSigned: boolean,
  portable = false,
  msiInstalled = false
): boolean {
  if (portable || msiInstalled) return false
  return platform !== 'darwin' || !adhocSigned
}
