from pathlib import Path
import json,hashlib,xml.etree.ElementTree as ET
home=Path("built/Isolines-Xcode")
proj=home/'Isolines.xcodeproj'
shared=proj/'xcshareddata/xcschemes'; shared.mkdir(exist_ok=True,parents=True)
def uid(token):
    return hashlib.sha256(token.encode()).hexdigest().upper()[:24]
nodes={}
def obj(key,cls,**kwargs):
    node=uid(key);assert node not in nodes;nodes[node]={'isa':cls,**kwargs};return node
def value(x):
    if type(x)==list:return '('+''.join(value(a)+', ' for a in x)+')'
    if type(x)==dict:return '{\n'+''.join(str(k)+' = '+value(v)+';\n' for k,v in x.items())+'}'
    if isinstance(x,str) and x.isalnum():return x
    return json.dumps(x)
def conf(key,settings):
    configs=[]
    for mode in ['Debug','Release']:
        cfg=settings.copy()
        cfg.update(GCC_OPTIMIZATION_LEVEL='0' if mode=='Debug' else 's')
        configs.append(obj(key+mode,'XCBuildConfiguration',buildSettings=cfg,name=mode))
    return obj('conf'+key,'XCConfigurationList',buildConfigurations=configs,defaultConfigurationIsVisible=0,defaultConfigurationName='Release')
children=[]
for f,kind in [('Isolines.m','sourcecode.c.objc'),('index.html','text.html'),('AppAssets.xcassets','folder.assetcatalog'),('iOS-Info.plist','text.plist.xml'),('Mac-Info.plist','text.plist.xml')]:
    children.append(obj(f,'PBXFileReference',lastKnownFileType=kind,path=f,sourceTree='<group>'))
products=[];targets=[]
for tag in ['iOS','Mac']:
    name='Isolines-'+tag
    ios=tag=='iOS'
    def phase(t,files):
        return obj(name+t,'PBX'+t+'BuildPhase', buildActionMask=2147483647,files=[obj(name+f,'PBXBuildFile',fileRef=uid(f)) for f in files],runOnlyForDeploymentPostprocessing=0)
    phases=[phase('Sources',['Isolines.m']),phase('Frameworks',[]),phase('Resources',['index.html','AppAssets.xcassets'])]
    product=obj(name+'app','PBXFileReference',explicitFileType='wrapper.application',includeInIndex=0,path=name+'.app',sourceTree='BUILT_PRODUCTS_DIR')
    products.append(product)
    cfg=dict(ASSETCATALOG_COMPILER_APPICON_NAME='AppIcon',CODE_SIGN_STYLE='Automatic',
         CURRENT_PROJECT_VERSION='3',MARKETING_VERSION='1.0.2',GENERATE_INFOPLIST_FILE='NO',
         INFOPLIST_FILE=tag+'-Info.plist',PRODUCT_BUNDLE_IDENTIFIER='studio.isoline.patterns',
         PRODUCT_NAME=name, SDKROOT='iphoneos' if ios else 'macosx',
         SUPPORTED_PLATFORMS='iphoneos iphonesimulator' if ios else 'macosx',
         OTHER_LDFLAGS=['$(inherited)','-framework','Foundation','-framework','WebKit','-framework','UIKit' if ios else 'Cocoa'])
    if ios:cfg.update(TARGETED_DEVICE_FAMILY='1,2',IPHONEOS_DEPLOYMENT_TARGET='16.0',SUPPORTS_MACCATALYST='NO')
    else:cfg.update(MACOSX_DEPLOYMENT_TARGET='13.0',CODE_SIGN_IDENTITY='-')
    t=obj(name,'PBXNativeTarget',buildConfigurationList=conf(name,cfg),buildPhases=phases,buildRules=[],dependencies=[],name=name,productName=name,productReference=product,productType='com.apple.product-type.application')
    targets.append(t)
    scheme=ET.Element('Scheme',LastUpgradeVersion='1600',version='1.7')
    ref=dict(BuildableIdentifier='primary',BlueprintIdentifier=t,BuildableName=name+'.app',BlueprintName=name,ReferencedContainer='container:Isolines.xcodeproj')
    item=ET.SubElement(ET.SubElement(ET.SubElement(scheme,'BuildAction',parallelizeBuildables='YES',buildImplicitDependencies='YES'),'BuildActionEntries'),'BuildActionEntry',buildForTesting='YES',buildForRunning='YES',buildForProfiling='YES',buildForArchiving='YES',buildForAnalyzing='YES')
    ET.SubElement(item,'BuildableReference',**ref)
    debug=dict(selectedDebuggerIdentifier='Xcode.DebuggerFoundation.Debugger.LLDB',selectedLauncherIdentifier='Xcode.DebuggerFoundation.Launcher.LLDB')
    ET.SubElement(scheme,'TestAction',buildConfiguration='Debug',**debug)
    launch=ET.SubElement(scheme,'LaunchAction',buildConfiguration='Debug',launchStyle='0',useCustomWorkingDirectory='NO',ignoresPersistentStateOnLaunch='NO',debugDocumentVersioning='YES',allowLocationSimulation='YES',**debug)
    profile=ET.SubElement(scheme,'ProfileAction',buildConfiguration='Release',shouldUseLaunchSchemeArgsEnv='YES')
    for action in (launch,profile):ET.SubElement(ET.SubElement(action,'BuildableProductRunnable',runnableDebuggingMode='0'),'BuildableReference',**ref)
    ET.SubElement(scheme,'AnalyzeAction',buildConfiguration='Debug')
    ET.SubElement(scheme,'ArchiveAction',buildConfiguration='Release',revealArchiveInOrganizer='YES')
    ET.indent(scheme);ET.ElementTree(scheme).write(shared/(name+'.xcscheme'),encoding='UTF-8',xml_declaration=True)
group=obj('products','PBXGroup',children=products,name='Products',sourceTree='<group>')
main=obj('main','PBXGroup',children=children+[group],sourceTree='<group>')
root=obj('proj','PBXProject',attributes={'LastUpgradeCheck':'1600','BuildIndependentTargetsInParallel':'YES'},buildConfigurationList=conf('proj',dict(CLANG_ENABLE_OBJC_ARC='YES',CLANG_ENABLE_MODULES='YES',GCC_C_LANGUAGE_STANDARD='gnu17')),compatibilityVersion='Xcode 14.0',developmentRegion='ru',hasScannedForEncodings=0,knownRegions=['ru','en','Base'],mainGroup=main,productRefGroup=group,projectDirPath='',projectRoot='',targets=targets)
(proj/'project.pbxproj').write_text('// !$*UTF8*$!\n'+value(dict(archiveVersion=1,classes={},objectVersion=56,objects=nodes,rootObject=root))+'\n')
(home/'README.txt').write_text('''Изолинии • iPhone, iPad и Mac

В архиве один проект Xcode с двумя схемами. Редактор находится в index.html и работает локально. Для сборки не нужны внешние пакеты.

iPhone и iPad с iOS или iPadOS 16 и новее

1. Распакуйте весь архив на Mac. Откройте Isolines.xcodeproj в Xcode.
2. Выберите схему Isolines-iOS. В настройках Xcode добавьте собственный Apple Account.
3. Откройте цель Isolines-iOS, вкладку Signing & Capabilities. Оставьте автоматическую подпись и выберите свою команду в поле Team. Если идентификатор занят, укажите свой уникальный Bundle Identifier.
4. Подключите устройство, выберите его в Xcode и нажмите ⌘R. Если iPhone запросит режим разработчика, следуйте подсказкам iOS. Для теста на симуляторе выберите симулятор.
5. Xcode заново соберёт и подпишет приложение. Отдельно скачивать IPA для этого способа не нужно. Срок действия установки зависит от профиля разработчика.

Mac с macOS 13 и новее

Выберите схему Isolines-Mac, устройство My Mac и нажмите ⌘R. Локальная сборка не требует сертификата Developer ID.

Сохранение

Сохранённые узоры хранятся на устройстве. Для переноса между устройствами или из веб-редактора нажмите «Сохранить», затем «Скачать настройки JSON». На другом устройстве нажмите значок папки рядом с «Мои узоры» и выберите этот файл.
''')
from pbxproj import XcodeProject
x=XcodeProject.load(str(proj/'project.pbxproj'))
for t in x.objects.get_targets():
 refs=[x.objects[o] for o in t.buildPhases]
 names=[x.objects[x.objects[b].fileRef].path for a in refs for b in a.files]
 assert set(names)=={'Isolines.m','index.html','AppAssets.xcassets'}
 print(t.name,names)
