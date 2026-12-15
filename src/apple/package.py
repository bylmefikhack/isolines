from pathlib import Path
import plistlib,shutil,json
from PIL import Image
Path("built/apple/Isolines.app/Contents").mkdir(exist_ok=True,parents=True)
Path("built/apple/Payload/Isolines.app").mkdir(exist_ok=True,parents=True)
a=Path('built/apple')
mac=a/'Isolines.app/Contents'
ios=a/'Payload/Isolines.app'
res=mac/'Resources';res.mkdir(parents=True,exist_ok=True)
x=Path('built/Isolines-Xcode')
(x/'Isolines.xcodeproj').mkdir(exist_ok=True,parents=True)
base=dict(CFBundleDevelopmentRegion='ru',CFBundleDisplayName='Изолинии',CFBundleExecutable='Isolines',CFBundleName='Isolines',
         CFBundleInfoDictionaryVersion='6.0',CFBundlePackageType='APPL',CFBundleShortVersionString='1.0.1',CFBundleVersion='2',CFBundleIdentifier='studio.isoline.patterns')
macInfo=dict(**base,NSPrincipalClass='NSApplication',NSHighResolutionCapable=True,CFBundleIconFile='Isolines.icns',
    LSMinimumSystemVersion='13.0',LSApplicationCategoryType='public.app-category.graphics-design')
iosInfo=dict(**base,LSRequiresIPhoneOS=True,MinimumOSVersion='16.0',UIDeviceFamily=[1,2],UIRequiredDeviceCapabilities=['arm64'],
     UILaunchScreen={},UIUserInterfaceStyle='Light',CFBundleSupportedPlatforms=['iPhoneOS'],
     UIApplicationSceneManifest=dict(UIApplicationSupportsMultipleScenes=False,UISceneConfigurations=dict(
        UIWindowSceneSessionRoleApplication=[dict(UISceneConfigurationName='Editor',UISceneDelegateClassName='IsoScene',UISceneClassName='UIWindowScene')])),
     UISupportedInterfaceOrientations=['UIInterfaceOrientationPortrait','UIInterfaceOrientationLandscapeLeft','UIInterfaceOrientationLandscapeRight'],
     CFBundleIcons={'CFBundlePrimaryIcon':{'CFBundleIconFiles':['AppIcon60x60']}})
iosInfo['CFBundleIcons~ipad']={'CFBundlePrimaryIcon':{'CFBundleIconFiles':['AppIcon60x60','AppIcon76x76','AppIcon83.5x83.5']}}
iosInfo['UISupportedInterfaceOrientations~ipad']=iosInfo['UISupportedInterfaceOrientations']+['UIInterfaceOrientationPortraitUpsideDown']
icons=Path('built/icons')
for name,size in [('60x60@2x',120),('60x60@3x',180),('76x76',76),('76x76@2x',152),('83.5x83.5@2x',167)]:
    shutil.copyfile(icons/f'square-{size}.png',ios/f'AppIcon{name}.png')
Image.open(icons/'desktop-1024.png').save(res/'Isolines.icns')
for dest in (ios,res,x):shutil.copyfile('built/index.html',dest/'index.html')
for d,info in [(ios,iosInfo),(mac,macInfo)]: (d/'Info.plist').write_bytes(plistlib.dumps(info))
for name,p in [('iOS',iosInfo.copy()),('Mac',macInfo.copy())]:
    for key in ['CFBundleIcons','CFBundleIcons~ipad','CFBundleSupportedPlatforms','MinimumOSVersion','UIDeviceFamily','LSMinimumSystemVersion','CFBundleIconFile']:p.pop(key,None)
    p['CFBundleIdentifier']='$(PRODUCT_BUNDLE_IDENTIFIER)'
    p['CFBundleExecutable']='$(EXECUTABLE_NAME)'
    (x/f'{name}-Info.plist').write_bytes(plistlib.dumps(p))
shutil.copyfile('src/apple/Isolines.m',x/'Isolines.m')
asset=x/'AppAssets.xcassets';(asset/'AppIcon.appiconset').mkdir(exist_ok=True,parents=True)
info={'author':'xcode','version':1}
(asset/'Contents.json').write_text(json.dumps({'info':info}))
d=asset/'AppIcon.appiconset'
images=[]
for family,sets in [('iphone',[(20,[2,3]),(29,[2,3]),(40,[2,3]),(60,[2,3])]),('ipad',[(20,[1,2]),(29,[1,2]),(40,[1,2]),(76,[1,2]),(83.5,[2])]),('ios-marketing',[(1024,[1])]),('mac',[(s,[1,2]) for s in [16,32,128,256,512]])]:
    for size,scales in sets:
        for scale in scales:
            n=int(size*scale)
            imagefile=f'{family}-{size}-{scale}.png'
            icon=icons/('desktop' if family=='mac' else 'square')
            shutil.copyfile(f'{icon}-{n}.png',d/imagefile)
            images.append(dict(idiom=family,size=f'{size}x{size}',scale=f'{scale}x',filename=imagefile))
(d/'Contents.json').write_text(json.dumps(dict(images=images,info=info),indent=2))
