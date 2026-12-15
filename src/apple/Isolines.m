#ifdef LOCAL_CROSS
#import "Declarations.h"
#else
#import <TargetConditionals.h>
#define PHONE TARGET_OS_IOS
#if PHONE
#import <UIKit/UIKit.h>
#else
#import <Cocoa/Cocoa.h>
#endif
#import <WebKit/WebKit.h>
#endif
#if PHONE
@interface Editor : UIViewController<WKScriptMessageHandler>
#else
@interface Editor : NSObject<NSApplicationDelegate,WKScriptMessageHandler,WKUIDelegate>
@property(strong) NSWindow *window;
#endif
@property(strong) WKWebView *web;
@property(strong) NSFileHandle *writer;
@property(strong) NSURL *directory;
@property(strong) NSURL *destination;
@property(copy) NSString *label;
@end
@implementation Editor
- (void)buildWebView {
    WKWebViewConfiguration *config=[WKWebViewConfiguration new];
#if PHONE
    config.allowsInlineMediaPlayback=YES;
#endif
    [config.userContentController addScriptMessageHandler:self name:@"isolines"];
    self.web=[[WKWebView alloc] initWithFrame:CGRectZero configuration:config];
    NSURL *page=[[NSBundle mainBundle] URLForResource:@"index" withExtension:@"html"];
    [self.web loadFileURL:page allowingReadAccessToURL:page];
}
- (void)clean {
    [self.writer closeAndReturnError:NULL];self.writer=nil;
    if(self.directory)[NSFileManager.defaultManager removeItemAtURL:self.directory error:NULL];
    self.directory=nil;self.destination=nil;
}
- (BOOL)receive:(NSString*)part {
    NSFileManager *fm=NSFileManager.defaultManager;
    if([part hasPrefix:@"B"]){
        [self clean];
        NSString *name=[part substringFromIndex:1];
        if(!name.length||name.length>128||![name.lastPathComponent isEqualToString:name]||
           [name isEqualToString:@"."]||[name isEqualToString:@".."])return NO;
        self.label=name;
        self.directory=[fm.temporaryDirectory URLByAppendingPathComponent:NSUUID.UUID.UUIDString];
        if(![fm createDirectoryAtURL:self.directory withIntermediateDirectories:YES attributes:nil error:NULL])return NO;
        self.destination=[self.directory URLByAppendingPathComponent:name];
        if(![fm createFileAtPath:self.destination.path contents:nil attributes:nil])return NO;
        self.writer=[NSFileHandle fileHandleForWritingAtPath:self.destination.path];
        return self.writer!=nil;
    }
    if(!self.writer)return NO;
    if([part hasPrefix:@"D"]&&part.length<300000){
        NSData *bytes=[[NSData alloc] initWithBase64EncodedString:[part substringFromIndex:1] options:0];
        return bytes&&[self.writer writeData:bytes error:NULL];
    }
    if(![part isEqualToString:@"E"]||![self.writer closeAndReturnError:NULL])return NO;
    self.writer=nil;
#if PHONE
    UIDocumentPickerViewController *save=[[UIDocumentPickerViewController alloc] initForExportingURLs:@[self.destination] asCopy:YES];
    [self presentViewController:save animated:YES completion:nil];
#else
    NSSavePanel *panel=NSSavePanel.savePanel;
    panel.nameFieldStringValue=self.label;
    if([panel runModal]==1){
        NSData *contents=[NSData dataWithContentsOfURL:self.destination options:1 error:NULL];
        if(!contents||![contents writeToURL:panel.URL options:1 error:NULL])return NO;
    }
    [self clean];
#endif
    return YES;
}
- (void)userContentController:(WKUserContentController*)controller didReceiveScriptMessage:(WKScriptMessage*)message {
    if(!message.frameInfo.isMainFrame||![message.body isKindOfClass:NSString.class])return;
    BOOL ok=[self receive:message.body];
    if(!ok)[self clean];
    [self.web evaluateJavaScript:ok?@"window.isolineAck(true)":@"window.isolineAck(false)" completionHandler:nil];
}
#if PHONE
- (void)viewDidLoad {
    [super viewDidLoad];self.view.backgroundColor=UIColor.whiteColor;
    [self buildWebView];[self.view addSubview:self.web];
}
- (void)viewDidLayoutSubviews {
    [super viewDidLayoutSubviews];self.web.frame=self.view.safeAreaLayoutGuide.layoutFrame;
}
#else
- (void)webView:(WKWebView*)webView runOpenPanelWithParameters:(WKOpenPanelParameters*)params
    initiatedByFrame:(WKFrameInfo*)frame completionHandler:(void (^)(NSArray<NSURL*>*))done {
    NSOpenPanel *panel=NSOpenPanel.openPanel;
    done([panel runModal]==1?panel.URLs:nil);
}
- (BOOL)applicationShouldTerminateAfterLastWindowClosed:(NSApplication*)app{return YES;}
- (void)applicationDidFinishLaunching:(NSNotification*)note {
    NSApplication *app=NSApplication.sharedApplication;
    NSMenu *menu=[NSMenu new];
    NSMenuItem *appItem=[NSMenuItem new], *editItem=[NSMenuItem new];
    [menu addItem:appItem];[menu addItem:editItem];
    NSMenu *application=[[NSMenu alloc] initWithTitle:@"Изолинии"];
    [application addItemWithTitle:@"Скрыть Изолинии" action:@selector(hide:) keyEquivalent:@"h"];
    [application addItemWithTitle:@"Завершить Изолинии" action:@selector(terminate:) keyEquivalent:@"q"];
    appItem.submenu=application;
    NSMenu *edit=[[NSMenu alloc] initWithTitle:@"Правка"];
    [edit addItemWithTitle:@"Вырезать" action:@selector(cut:) keyEquivalent:@"x"];
    [edit addItemWithTitle:@"Копировать" action:@selector(copy:) keyEquivalent:@"c"];
    [edit addItemWithTitle:@"Вставить" action:@selector(paste:) keyEquivalent:@"v"];
    [edit addItemWithTitle:@"Выбрать всё" action:@selector(selectAll:) keyEquivalent:@"a"];
    editItem.submenu=edit;app.mainMenu=menu;
    self.window=[[NSWindow alloc] initWithContentRect:CGRectMake(0,0,1240,780) styleMask:15 backing:2 defer:NO];
    self.window.title=@"Изолинии";self.window.minSize=(CGSize){390,530};
    self.window.releasedWhenClosed=NO;
    [self buildWebView];self.web.UIDelegate=self;
    self.web.autoresizingMask=18;self.window.contentView=self.web;
    [self.window center];[self.window makeKeyAndOrderFront:nil];
    [app activateIgnoringOtherApps:YES];
}
#endif
@end
#if PHONE
@interface IsoApp : UIResponder<UIApplicationDelegate>
@end
@implementation IsoApp
@end
@interface IsoScene : UIResponder<UIWindowSceneDelegate>
@property(strong,nonatomic) UIWindow *window;
@end
@implementation IsoScene
- (void)scene:(UIScene*)scene willConnectToSession:(UISceneSession*)session options:(UISceneConnectionOptions*)options {
    self.window=[[UIWindow alloc] initWithWindowScene:(UIWindowScene*)scene];
    self.window.rootViewController=[Editor new];[self.window makeKeyAndVisible];
}
@end
#else
static Editor *delegate;
#endif
int main(int argc,char **argv){
    @autoreleasepool {
#if PHONE
        return UIApplicationMain(argc,argv,nil,@"IsoApp");
#else
        NSApplication *app=NSApplication.sharedApplication;
        [app setActivationPolicy:0];delegate=[Editor new];app.delegate=delegate;[app run];return 0;
#endif
    }
}
