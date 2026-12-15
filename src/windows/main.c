#define COBJMACROS
#define _UNICODE
#include <windows.h>
#include <shlobj.h>
#include <shlwapi.h>
#include <strsafe.h>
#include "WebView2.h"
static HWND window;
static WCHAR home[4096], editor[2048], profile[MAX_PATH];
static ICoreWebView2Controller *controller;
static ICoreWebView2 *browser;
static void fallback(void){
    if(!IsWindow(window))return;
    if(MessageBoxW(window,L"Не удалось запустить Microsoft Edge WebView2. Открыть локальный редактор в браузере?",
        L"Изолинии",MB_YESNO|MB_ICONINFORMATION)==IDYES)
        ShellExecuteW(window,L"open",editor,NULL,NULL,SW_SHOWNORMAL);
    PostMessageW(window,WM_CLOSE,0,0);
}
static void syncBounds(void){
    RECT r;
    if(controller&&GetClientRect(window,&r))
        ICoreWebView2Controller_put_Bounds(controller,r);
}
static LRESULT CALLBACK handle(HWND w,UINT msg,WPARAM wp,LPARAM lp){
    switch(msg){
        case WM_SIZE:syncBounds();return 0;
        case WM_MOVE:
            if(controller)ICoreWebView2Controller_NotifyParentWindowPositionChanged(controller);
            return 0;
        case WM_DPICHANGED:{
            RECT *r=(RECT*)lp;
            SetWindowPos(w,NULL,r->left,r->top,r->right-r->left,r->bottom-r->top,SWP_NOZORDER|SWP_NOACTIVATE);
            syncBounds();return 0;
        }
        case WM_SETFOCUS:
            if(controller)ICoreWebView2Controller_MoveFocus(controller,COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);
            return 0;
        case WM_GETMINMAXINFO:{
            MINMAXINFO *mi=(MINMAXINFO*)lp;mi->ptMinTrackSize.x=390;mi->ptMinTrackSize.y=480;return 0;
        }
        case WM_DESTROY:
            if(browser){ICoreWebView2_Release(browser);browser=NULL;}
            if(controller){ICoreWebView2Controller_Close(controller);ICoreWebView2Controller_Release(controller);controller=NULL;}
            PostQuitMessage(0);return 0;
        default:return DefWindowProcW(w,msg,wp,lp);
    }
}
typedef ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler EnvCb;
typedef ICoreWebView2CreateCoreWebView2ControllerCompletedHandler CtlCb;
static const GUID envId={0x4e8a3389,0xc9d8,0x4bd2,{0xb6,0xb5,0x12,0x4f,0xee,0x6c,0xc1,0x4d}};
static const GUID ctlId={0x6c4819f3,0xc9b7,0x4260,{0x81,0x27,0xc9,0xf5,0xbd,0xe7,0xf6,0x8c}};
#define HANDLER(T,tag) \
static ULONG STDMETHODCALLTYPE tag##Add(T *p){(void)p;return 2;} \
static ULONG STDMETHODCALLTYPE tag##Release(T *p){(void)p;return 1;} \
static HRESULT STDMETHODCALLTYPE tag##Query(T *p, REFIID iid, void **out){ \
    if(!out)return E_POINTER; *out=NULL; \
    if(IsEqualIID(iid,&IID_IUnknown)||IsEqualIID(iid,&tag##Id)){*out=p;tag##Add(p);return S_OK;} \
    return E_NOINTERFACE; }
HANDLER(EnvCb,env)
HANDLER(CtlCb,ctl)
static HRESULT STDMETHODCALLTYPE onController(CtlCb *self,HRESULT hr,ICoreWebView2Controller *result){
    if(FAILED(hr)||!result){fallback();return S_OK;}
    controller=result;ICoreWebView2Controller_AddRef(controller);
    if(FAILED(ICoreWebView2Controller_get_CoreWebView2(controller,&browser))||!browser){fallback();return S_OK;}
    syncBounds();
    ICoreWebView2Controller_put_IsVisible(controller,TRUE);
    if(FAILED(ICoreWebView2_Navigate(browser,home)))fallback();
    return S_OK;
}
static ICoreWebView2CreateCoreWebView2ControllerCompletedHandlerVtbl ctlVTable={ctlQuery,ctlAdd,ctlRelease,onController};
static CtlCb ctlHandler={&ctlVTable};
static HRESULT STDMETHODCALLTYPE onEnv(EnvCb *self,HRESULT hr,ICoreWebView2Environment *result){
    if(FAILED(hr)||!result||FAILED(ICoreWebView2Environment_CreateCoreWebView2Controller(result,window,&ctlHandler)))fallback();
    return S_OK;
}
static ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandlerVtbl envVTable={envQuery,envAdd,envRelease,onEnv};
static EnvCb envHandler={&envVTable};
int WINAPI wWinMain(HINSTANCE instance,HINSTANCE ignored,PWSTR args,int show){
    if(FAILED(CoInitializeEx(NULL,COINIT_APARTMENTTHREADED)))return 1;
    DWORD length=ARRAYSIZE(home);
    if(!GetModuleFileNameW(NULL,editor,ARRAYSIZE(editor))||!PathRemoveFileSpecW(editor)||
       FAILED(StringCchCatW(editor,ARRAYSIZE(editor),L"\\index.html"))||!PathFileExistsW(editor)||
       FAILED(UrlCreateFromPathW(editor,home,&length,0))){
        MessageBoxW(NULL,L"Распакуйте архив целиком. Рядом с приложением нужен файл index.html.",L"Изолинии",MB_ICONWARNING);return 1;
    }
    WNDCLASSEXW wc={.cbSize=sizeof(wc),.lpfnWndProc=handle,.hInstance=instance,.hIcon=LoadIconW(instance,MAKEINTRESOURCEW(1)),
        .hCursor=LoadCursorW(NULL,IDC_ARROW),.hbrBackground=(HBRUSH)(COLOR_WINDOW+1),.lpszClassName=L"IsolineStudioMain"};
    if(!RegisterClassExW(&wc))return 1;
    RECT work;SystemParametersInfoW(SPI_GETWORKAREA,0,&work,0);
    int w=min(work.right-work.left,1440),h=min(work.bottom-work.top,960);
    window=CreateWindowExW(0,wc.lpszClassName,L"Изолинии",WS_OVERLAPPEDWINDOW|WS_CLIPCHILDREN,
        (work.left+work.right-w)/2,(work.top+work.bottom-h)/2,w,h,NULL,NULL,instance,NULL);
    if(!window)return 1;
    ShowWindow(window,show);UpdateWindow(window);
    if(FAILED(SHGetFolderPathW(NULL,CSIDL_LOCAL_APPDATA|CSIDL_FLAG_CREATE,NULL,0,profile))||
       !PathAppendW(profile,L"IsolineStudio")||
       FAILED(CreateCoreWebView2EnvironmentWithOptions(NULL,profile,NULL,&envHandler)))fallback();
    MSG msg;
    while(GetMessageW(&msg,NULL,0,0)>0){TranslateMessage(&msg);DispatchMessageW(&msg);}
    CoUninitialize();return 0;
}
