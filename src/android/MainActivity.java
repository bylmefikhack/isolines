package studio.isoline.patterns;
import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.net.Uri;
import android.webkit.*;
import android.view.*;
import android.widget.*;
import android.util.Base64;
import java.io.*;
import java.util.*;

public final class MainActivity extends Activity {
    private static final String HOME="https://appassets.androidplatform.net/index.html";
    private WebView web;
    private ValueCallback<Uri[]> choose;
    private File saved;
    private final Writer bridge=new Writer();
    @Override public void onCreate(Bundle bundle) {
        super.onCreate(bundle);
        FrameLayout root=new FrameLayout(this);
        root.setBackgroundColor(0xFFFFFFFF);
        getWindow().setStatusBarColor(0xFFFFFFFF);
        getWindow().setNavigationBarColor(0xFFFFFFFF);
        getWindow().getDecorView().setSystemUiVisibility(
             View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        if(android.os.Build.VERSION.SDK_INT>=35){
            root.setOnApplyWindowInsetsListener((view,insets)->{
                android.graphics.Insets a=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                view.setPadding(a.left,a.top,a.right,a.bottom);
                return insets;
            });
        }
        web=new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(-1,-1));setContentView(root);
        WebSettings settings=web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest req){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest req){
                String scheme=req.getUrl().getScheme();
                if("data".equals(scheme)||"blob".equals(scheme))return null;
                if(HOME.equals(req.getUrl().toString())&&req.isForMainFrame()){
                    try{return new WebResourceResponse("text/html","UTF-8",getAssets().open("index.html"));}
                    catch(IOException e){return null;}
                }
                return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> cb,FileChooserParams params){
                if(choose!=null)choose.onReceiveValue(null);
                choose=cb;
                Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE);
                try{startActivityForResult(i,42);}catch(Exception e){choose=null;cb.onReceiveValue(null);}
                return true;
            }
        });
        web.addJavascriptInterface(bridge,"IsolineFiles");web.loadUrl(HOME);
    }
    private void ack(boolean status){
        runOnUiThread(()->{if(web!=null)web.evaluateJavascript("window.isolineAck("+status+")",null);});
    }
    private static String mime(String filename){
        switch(filename.substring(filename.lastIndexOf('.')+1).toLowerCase(Locale.ROOT)){
            case "jpg":return "image/jpeg";
            case "png":return "image/png";
            case "webp":return "image/webp";
            case "svg":return "image/svg+xml";
            case "webm":return "video/webm";
            case "mp4":return "video/mp4";
            case "json":return "application/json";
            default:return null;
        }
    }
    public final class Writer {
        private File temp;
        private String name;
        private OutputStream file;
        private long bytes;
        synchronized void cancel(){
            try{if(file!=null)file.close();}catch(Exception ignored){}
            if(temp!=null)temp.delete();file=null;temp=null;bytes=0;
        }
        @JavascriptInterface public synchronized void postMessage(String packet){
            try{
                char op=packet.charAt(0);
                if(op=='X'){cancel();return;}
                if(op=='B'){
                    cancel();name=packet.substring(1);
                    if(name.length()>128||name.contains("/")||name.indexOf(92)>=0||mime(name)==null)throw new IOException();
                    temp=File.createTempFile("isoline-",".part",getCacheDir());
                    file=new BufferedOutputStream(new FileOutputStream(temp));
                }else if(op=='D' && file!=null){
                    if(packet.length()>300000)throw new IOException();
                    byte[] data=Base64.decode(packet.substring(1),Base64.NO_WRAP);
                    bytes+=data.length;if(bytes>400L*1024*1024)throw new IOException();
                    file.write(data);
                }else if(op=='E' && file!=null){
                    file.close();file=null;
                    final File export=temp;temp=null;
                    final String label=name;
                    runOnUiThread(()->present(export,label));
                }else throw new IOException();
                ack(true);
            }catch(Exception e){cancel();ack(false);}
        }
    }
    private void present(File f,String label){
        if(saved!=null||isFinishing()){f.delete();return;}
        saved=f;
        Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
            .setType(mime(label)).putExtra(Intent.EXTRA_TITLE,label);
        try{startActivityForResult(intent,41);}
        catch(Exception e){saved=null;f.delete();notifyUser("Не удалось открыть выбор папки");}
    }
    void notifyUser(String msg){runOnUiThread(()->Toast.makeText(this,msg,Toast.LENGTH_SHORT).show());}
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        Uri dest=(result==RESULT_OK&&data!=null)?data.getData():null;
        if(request==42&&choose!=null){
            choose.onReceiveValue(dest==null?null:new Uri[]{dest});choose=null;
        }else if(request==41&&saved!=null){
            final File source=saved;saved=null;
            if(dest==null){source.delete();return;}
            new Thread(()->{
                try{
                    try(InputStream input=new FileInputStream(source);OutputStream out=getContentResolver().openOutputStream(dest,"w")){
                        byte[] buf=new byte[65536];int n;
                        while((n=input.read(buf))!=-1)out.write(buf,0,n);
                    }
                    notifyUser("Файл сохранён");
                }catch(Exception e){notifyUser("Не удалось сохранить файл");}
                finally{source.delete();}
            }).start();
        }
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("(function(){var d=document.querySelector('dialog[open]');if(d){d.close();return true;}if(document.body.classList.contains('focus')){document.getElementById('expand').click();return true;}return false;})()",s->{if(!"true".equals(s))finish();});
    }
    @Override public void onDestroy(){
        bridge.cancel();
        if(saved!=null)saved.delete();
        if(web!=null){web.removeJavascriptInterface("IsolineFiles");web.destroy();web=null;}
        super.onDestroy();
    }
}
