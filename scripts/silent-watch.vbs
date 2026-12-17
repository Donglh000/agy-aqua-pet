Set fso = CreateObject("Scripting.FileSystemObject")
Set WshShell = CreateObject("WScript.Shell")
scriptsDir = fso.GetParentFolderName(WScript.ScriptFullName)
rootDir = fso.GetParentFolderName(scriptsDir)
entryJs = fso.BuildPath(rootDir, "src\index.mjs")
WshShell.Run "node """ & entryJs & """ watch", 0, False
