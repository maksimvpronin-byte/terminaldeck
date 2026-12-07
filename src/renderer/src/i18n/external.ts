/**
 * Phrases that reach the interface as data, not as source.
 *
 * A failed file copy is explained by whichever part noticed: the RDP client,
 * which is C and speaks over a pipe, or the transfer in the main process. Both
 * hand up a finished English sentence, and the screen shows it through `t()`
 * like everything else — but the key is a value at that point, so the phrase
 * book's coverage test cannot see it written anywhere in the renderer.
 *
 * Listing them here is what makes them visible to it. The same test then reads
 * the sources below and checks the list against what they actually say, so a
 * sentence reworded on one side of the pipe cannot quietly go untranslated on
 * the other.
 */
export const EXTERNAL_PHRASE_SOURCES = [
  'resources/freerdp/shim/td_rdp.c',
  'src/main/rdp/ClipboardDownload.ts',
  'src/main/ssh/SSHManager.ts',
  'src/main/ipc/mRemoteNgImport.ts',
  'src/main/store/mRemoteNgImport.ts'
]

export const EXTERNAL_PHRASES = [
  'Nothing is copied on this computer',
  'This build cannot read local files into the clipboard',
  'Windows would not accept the copied paths',
  'Cannot open the copied files on this computer',
  'This session cannot carry a file of 2 GB or more',
  'The server did not supply a file list',
  'Invalid RDP file list',
  'Unterminated RDP file name',
  'Unsafe RDP file name',
  'RDP links are not supported',
  'The server did not supply the file size',
  'Clipboard transfer exceeds 20 GB',
  'Duplicate RDP file name',
  'A file is used as a directory',
  'RDP file transfer timed out',
  'The RDP server refused or truncated the file transfer',
  'The remote desktop refused to hand over the file; its policy may forbid copying files out',
  'Could not write the received file',
  // The SSH password and keyboard-interactive prompts the app asks itself
  'Password required',
  'Password',
  'Passphrase required',
  'Passphrase',
  'Additional authentication',
  // Errors raised while reading or saving an mRemoteNG export.
  'This file is not a valid mRemoteNG XML export.',
  'The mRemoteNG XML file is larger than 32 MB.',
  'mRemoteNG XML exports with a document type cannot be imported.',
  'Export the connections from mRemoteNG without full-file encryption.',
  'The XML folder hierarchy is too deep.',
  'Choose the XML file again to import it.',
  'Unlock the TerminalDeck vault to import passwords.',
  'Could not open the mRemoteNG passwords. Check the export password and file.',
  'Invalid connection selection.'
]
