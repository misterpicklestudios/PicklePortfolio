# The old version is taken away first. Is one of its files held by something else (a virus scanner, a backup), then the old uninstaller
# stops with code 2 and puts everything back, and the installer used to give up there. Now it goes on, and puts the new files over the old ones.
!macro customUnInstallCheck
  ${if} $R0 != 0
    DetailPrint "The old version could not be taken away ($R0): the new files go over it"
  ${endif}
  ClearErrors
!macroend
