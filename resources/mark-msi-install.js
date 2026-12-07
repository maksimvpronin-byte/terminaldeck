const { readFileSync, writeFileSync } = require('node:fs')
const { dirname, join } = require('node:path')

module.exports = function markMsiInstall(projectFile) {
  const project = readFileSync(projectFile, 'utf8')
  const group = '<ComponentGroup Id="ProductComponents" Directory="APPLICATIONFOLDER">'
  if (!project.includes(group)) throw new Error('Could not find the MSI application component group')

  // WiX includes this file beside the executable, only in the MSI package.
  // The updater checks it even when the executable is started directly.
  const marker = 'msi-install'
  writeFileSync(join(dirname(projectFile), marker), 'Installed by Windows Installer.\n')
  writeFileSync(
    projectFile,
    project.replace(
      group,
      `${group}
      <Component Id="MsiInstallMarker">
        <File Id="MsiInstallMarkerFile" Name="${marker}" Source="${marker}" KeyPath="yes"/>
      </Component>`
    )
  )
}
