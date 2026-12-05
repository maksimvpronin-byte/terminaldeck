/** Identifies an editable secret by its saved owner and field. */
export interface SavedSecretTarget {
  scope: 'session' | 'group' | 'credential' | 'inventoryOverride' | 'gitFolderOverride'
  id: string
  field: 'secretRef' | 'gatewaySecretRef' | 'rdpSecretRef'
}
