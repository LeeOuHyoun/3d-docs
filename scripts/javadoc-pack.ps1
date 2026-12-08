param([string]$Out)
$ErrorActionPreference = 'Stop'
$build = Split-Path $Out
$stage = Join-Path $build 'pack'
$dir = Join-Path $stage 'enovia-javadoc'
$zip = Join-Path $build 'enovia-javadoc.zip'
Remove-Item -Recurse -Force $stage, $zip -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force $dir | Out-Null
Copy-Item -Recurse (Join-Path $Out 'html'), (Join-Path $Out 'sources') $dir
Add-Type -TypeDefinition @"
using System.Runtime.InteropServices;
using System.Runtime.InteropServices.ComTypes;
[ComImport, Guid("00021401-0000-0000-C000-000000000046")] public class ShellLink {}
[ComImport, InterfaceType(ComInterfaceType.InterfaceIsIUnknown), Guid("000214F9-0000-0000-C000-000000000046")]
public interface IShellLinkW {
  void GetPath(System.IntPtr a, int b, System.IntPtr c, int d); void GetIDList(out System.IntPtr a); void SetIDList(System.IntPtr a);
  void GetDescription(System.IntPtr a, int b); void SetDescription([MarshalAs(UnmanagedType.LPWStr)] string a);
  void GetWorkingDirectory(System.IntPtr a, int b); void SetWorkingDirectory([MarshalAs(UnmanagedType.LPWStr)] string a);
  void GetArguments(System.IntPtr a, int b); void SetArguments([MarshalAs(UnmanagedType.LPWStr)] string a);
  void GetHotkey(out short a); void SetHotkey(short a); void GetShowCmd(out int a); void SetShowCmd(int a);
  void GetIconLocation(System.IntPtr a, int b, out int c); void SetIconLocation([MarshalAs(UnmanagedType.LPWStr)] string a, int b);
  void SetRelativePath([MarshalAs(UnmanagedType.LPWStr)] string a, int b); void Resolve(System.IntPtr a, int b);
  void SetPath([MarshalAs(UnmanagedType.LPWStr)] string a);
}
[ComImport, InterfaceType(ComInterfaceType.InterfaceIsIUnknown), Guid("45e2b4ae-b1c3-11d0-b92f-00a0c90312e1")]
public interface IShellLinkDataList {
  void AddDataBlock(System.IntPtr a); void CopyDataBlock(uint a, out System.IntPtr b); void RemoveDataBlock(uint a);
  void GetFlags(out uint a); void SetFlags(uint a);
}
public static class RelativeLink {
  public static void Save(string link, string target) {
    var shell = (IShellLinkW)new ShellLink();
    shell.SetPath(target);
    shell.SetRelativePath(link, 0);
    uint flags;
    ((IShellLinkDataList)shell).GetFlags(out flags);
    ((IShellLinkDataList)shell).SetFlags(flags | 0x40000);
    ((IPersistFile)shell).Save(link, true);
  }
}
"@
[RelativeLink]::Save((Join-Path $dir 'index.html.lnk'), (Join-Path $dir 'html\index.html'))
& "$env:windir\System32\tar.exe" -a -c -f $zip -C $stage enovia-javadoc
Remove-Item -Recurse -Force $stage
