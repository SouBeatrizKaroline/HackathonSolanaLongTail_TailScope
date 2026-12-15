package app.tailscope.mobile;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.content.Intent;
import android.widget.Button;
public class MainActivity extends Activity {
    private static final String URL="https://tailscope-xi.vercel.app/";
    private WebView web;
    public void onCreate(Bundle state) {
        super.onCreate(state);
        web=new WebView(this);
        web.setBackgroundColor(0xff0b1018);
        web.setOnApplyWindowInsetsListener((v,i)->{
            v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());
            return i;
        });
        WebSettings settings=web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient(){
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req){
                if(req.getUrl().toString().startsWith(URL)) return false;
                if("https".equals(req.getUrl().getScheme()) && req.hasGesture()){
                    try { startActivity(new Intent(Intent.ACTION_VIEW,req.getUrl())); }
                    catch(android.content.ActivityNotFoundException ignored){}
                }
                return true;
            }
            public void onReceivedError(WebView v,WebResourceRequest req,WebResourceError error){
                if(!req.isForMainFrame()) return;
                Button retry=new Button(MainActivity.this);
                retry.setText("TailScope • Check your internet connection and tap to retry");
                retry.setOnClickListener(b->open());
                setContentView(retry);
            }
        });
        open();
    }
    private void open(){setContentView(web);web.loadUrl(URL);}
    public void onBackPressed(){if(web.canGoBack()) web.goBack();else super.onBackPressed();}
}