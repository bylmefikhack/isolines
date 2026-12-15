from pathlib import Path
import subprocess as sp
a=Path('built/apple')
mac=a/'Isolines.app/Contents/MacOS'
phone=a/'Payload/Isolines.app'
for d in [mac,phone]:d.mkdir(parents=True,exist_ok=True)
for target in ['arm64-apple-ios16.0','arm64-apple-macos13.0','x86_64-apple-macos13.0']:
    ios='ios' in target
    triple=target.split('-')[0]
    obj=a/(target+'.o')
    sp.run(['clang-19','-target',target,'-fobjc-arc','-fblocks','-DLOCAL_CROSS=1','-DPHONE='+str(int(ios)),'-Oz','-Wno-undeclared-selector','-c','src/apple/Isolines.m','-o',obj],check=True)
    symbols=sp.check_output(['llvm-nm-19','-u',obj],text=True).split()
    plat='ios' if ios else 'macos'
    stubs=a/target
    stubs.mkdir(exist_ok=True)
    names={'System':'/usr/lib/libSystem.B.dylib','objc':'/usr/lib/libobjc.A.dylib'}
    for lib in ['Foundation','CoreFoundation','WebKit','UIKit' if ios else 'AppKit']:
        version='C' if lib in ('Foundation','AppKit') else 'A'
        names[lib]='/System/Library/Frameworks/'+lib+'.framework/'+('' if ios else 'Versions/'+version+'/')+lib
    exports={key:[] for key in names}
    exports['System']+=['dyld_stub_binder']
    for sym in symbols:
        if sym.startswith(('_objc','__objc')) or sym.endswith('_NSObject'):lib='objc'
        elif sym.startswith('___CF'):lib='CoreFoundation'
        elif sym.startswith('_UI') or '$_UI' in sym:lib='UIKit'
        elif '$_WK' in sym:lib='WebKit'
        elif sym.split('$_')[-1] in ('NSApplication','NSMenu','NSMenuItem','NSOpenPanel','NSSavePanel','NSWindow'):lib='AppKit'
        elif '$_NS' in sym:lib='Foundation'
        elif sym.startswith('___stack_chk'):lib='System'
        else:raise ValueError(sym)
        exports[lib].append(sym)
    paths=[]
    for lib,name in names.items():
        path=stubs/(lib+'.tbd')
        st=triple+'-'+plat
        path.write_text(f"""--- !tapi-tbd
tbd-version: 4
targets: [ {st} ]
install-name: '{name}'
current-version: 1.0.0
compatibility-version: 1.0.0
exports:
  - targets: [ {st} ]
    symbols: [ {', '.join(exports[lib])} ]
...
""")
        paths.append(path)
    outfile=phone/'Isolines' if ios else a/('mac-'+triple)
    sp.run(['ld64.lld-19','-arch',triple,'-platform_version',plat,'16.0' if ios else '13.0','18.0' if ios else '15.0','-no_adhoc_codesign','-o',outfile,obj,*paths],check=True)
sp.run(['llvm-lipo-19','-create',a/'mac-x86_64',a/'mac-arm64','-output',mac/'Isolines'],check=True)
