typedef unsigned long NSUInteger;
typedef long NSInteger;
#if defined(__arm64__)
typedef _Bool BOOL;
#else
typedef signed char BOOL;
#endif
#define YES ((BOOL)1)
#define NO ((BOOL)0)
#define nil ((id)0)
#define NULL ((void*)0)
typedef struct CGPoint {double x,y;} CGPoint;
typedef struct CGSize {double width,height;} CGSize;
typedef struct CGRect {CGPoint origin;CGSize size;} CGRect;
static const CGRect CGRectZero={{0,0},{0,0}};
static inline CGRect CGRectMake(double x,double y,double w,double h){return (CGRect){{x,y},{w,h}};}
@class NSString, NSData, NSURL, NSError, NSArray, NSDictionary, NSNotification;
__attribute__((objc_root_class))
@interface NSObject
+ (instancetype)alloc;
+ (instancetype)new;
- (instancetype)init;
+ (Class)class;
- (BOOL)isKindOfClass:(Class)cls;
@end
@interface NSString : NSObject
@property(readonly) NSUInteger length;
@property(readonly) NSString *lastPathComponent;
- (BOOL)hasPrefix:(NSString*)prefix;
- (BOOL)isEqualToString:(NSString*)text;
- (NSString*)substringFromIndex:(NSUInteger)index;
@end
@interface NSArray<__covariant ObjectType> : NSObject
+ (instancetype)arrayWithObjects:(const id [])objects count:(NSUInteger)n;
@end
@interface NSData : NSObject
+ (NSData*)dataWithContentsOfURL:(NSURL*)url options:(NSUInteger)options error:(NSError**)error;
- (instancetype)initWithBase64EncodedString:(NSString*)text options:(NSUInteger)opt;
- (BOOL)writeToURL:(NSURL*)url options:(NSUInteger)options error:(NSError**)e;
@end
@interface NSURL : NSObject
- (NSURL*)URLByAppendingPathComponent:(NSString*)component;
@property(readonly) NSString *path;
@end
@interface NSUUID : NSObject
+ (NSUUID*)UUID;
@property(readonly) NSString *UUIDString;
@end
@interface NSFileManager : NSObject
+ (NSFileManager*)defaultManager;
@property(readonly) NSURL *temporaryDirectory;
- (BOOL)createDirectoryAtURL:(NSURL*)url withIntermediateDirectories:(BOOL)x attributes:(NSDictionary*)attributes error:(NSError**)e;
- (BOOL)createFileAtPath:(NSString*)path contents:(NSData*)data attributes:(NSDictionary*)attributes;
- (BOOL)removeItemAtURL:(NSURL*)url error:(NSError**)error;
@end
@interface NSFileHandle : NSObject
+ (NSFileHandle*)fileHandleForWritingAtPath:(NSString*)path;
- (BOOL)writeData:(NSData*)data error:(NSError**)error;
- (BOOL)closeAndReturnError:(NSError**)error;
@end
@interface NSBundle : NSObject
+ (NSBundle*)mainBundle;
- (NSURL*)URLForResource:(NSString*)name withExtension:(NSString*)ext;
@end
#if PHONE
@class UIScene, UISceneSession, UISceneConnectionOptions, UIWindowScene, UIColor, UIApplication;
@protocol UIApplicationDelegate @end
@protocol UIWindowSceneDelegate @end
@interface UILayoutGuide : NSObject
@property(readonly) CGRect layoutFrame;
@end
@interface UIResponder : NSObject @end
@interface UIView : UIResponder
@property CGRect frame;
@property(readonly) UILayoutGuide *safeAreaLayoutGuide;
@property(retain) UIColor *backgroundColor;
- (void)addSubview:(UIView*)v;
@end
@interface UIColor : NSObject
+ (UIColor*)whiteColor;
@end
@interface UIViewController : UIResponder
@property(retain) UIView *view;
- (void)viewDidLoad;
- (void)viewDidLayoutSubviews;
- (void)presentViewController:(UIViewController*)ctl animated:(BOOL)animate completion:(void (^)(void))block;
@end
@interface UIWindow : UIView
- (instancetype)initWithWindowScene:(UIWindowScene*)scene;
@property(retain) UIViewController *rootViewController;
- (void)makeKeyAndVisible;
@end
@interface UIDocumentPickerViewController : UIViewController
- (instancetype)initForExportingURLs:(NSArray<NSURL*>*)urls asCopy:(BOOL)copy;
@end
extern int UIApplicationMain(int,char**,NSString*,NSString*);
#else
@class NSMenu;
@protocol NSApplicationDelegate @end
@interface NSView : NSObject
@property NSUInteger autoresizingMask;
@end
@interface NSWindow : NSObject
- (instancetype)initWithContentRect:(CGRect)frame styleMask:(NSUInteger)mask backing:(NSUInteger)type defer:(BOOL)shouldDefer;
@property(copy) NSString *title;
@property(retain) NSView *contentView;
@property CGSize minSize;
@property BOOL releasedWhenClosed;
- (void)center;
- (void)makeKeyAndOrderFront:(id)sender;
@end
@interface NSMenuItem : NSObject
@property(retain) NSMenu *submenu;
@end
@interface NSMenu : NSObject
- (instancetype)initWithTitle:(NSString*)title;
- (void)addItem:(NSMenuItem*)item;
- (NSMenuItem*)addItemWithTitle:(NSString*)title action:(SEL)action keyEquivalent:(NSString*)keys;
@end
@interface NSApplication : NSObject
+ (NSApplication*)sharedApplication;
@property(assign) id delegate;
@property(retain) NSMenu *mainMenu;
- (BOOL)setActivationPolicy:(NSInteger)policy;
- (void)activateIgnoringOtherApps:(BOOL)active;
- (void)run;
@end
@interface NSSavePanel : NSObject
+ (NSSavePanel*)savePanel;
@property(copy) NSString *nameFieldStringValue;
@property(readonly) NSURL *URL;
- (NSInteger)runModal;
@end
@interface NSOpenPanel : NSSavePanel
+ (NSOpenPanel*)openPanel;
@property(readonly) NSArray<NSURL*> *URLs;
@end
#endif
@protocol WKScriptMessageHandler @end
@protocol WKUIDelegate @end
@class WKOpenPanelParameters,WKFrameInfo;
@interface WKUserContentController : NSObject
- (void)addScriptMessageHandler:(id)handler name:(NSString*)name;
@end
@interface WKWebViewConfiguration : NSObject
@property(retain) WKUserContentController *userContentController;
@property BOOL allowsInlineMediaPlayback;
@end
@interface WKScriptMessage : NSObject
@property(readonly) id body;
@property(readonly) WKFrameInfo *frameInfo;
@end
@interface WKFrameInfo : NSObject
@property(readonly,getter=isMainFrame) BOOL mainFrame;
@end
#if PHONE
@interface WKWebView : UIView
#else
@interface WKWebView : NSView
#endif
- (instancetype)initWithFrame:(CGRect)frame configuration:(WKWebViewConfiguration*)configuration;
@property(assign) id UIDelegate;
- (id)loadFileURL:(NSURL*)url allowingReadAccessToURL:(NSURL*)scope;
- (void)evaluateJavaScript:(NSString*)code completionHandler:(void (^)(id,NSError*))complete;
@end
