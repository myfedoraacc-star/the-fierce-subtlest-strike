package app.strike.daily;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.Toast;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Shows the web app from files inside the APK. Only our own pages ever load here. */
public class MainActivity extends Activity {
    // A made-up address: every request to it is answered from the APK. Changing it would lose people's entries.
    static final String HOST = "app.strike.invalid", HOME = "https://" + HOST + "/index.html";
    static final int OPEN = 1, SAVE = 2, MIC = 3;
    WebView web;
    ValueCallback<Uri[]> picked;
    PermissionRequest mic;
    String backup;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0);
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(this, "Android");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return HOST.equals(r.getUrl().getHost()) ? asset(r.getUrl().getPath().substring(1)) : null;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (HOST.equals(r.getUrl().getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); }
                catch (ActivityNotFoundException e) { say("No app can open this link."); }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest r) {
                runOnUiThread(() -> {
                    if (r.getResources().length != 1 || !PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r.getResources()[0])) { r.deny(); return; }
                    if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) { r.grant(r.getResources()); return; }
                    mic = r;
                    requestPermissions(new String[] { Manifest.permission.RECORD_AUDIO }, MIC);
                });
            }
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (picked != null) picked.onReceiveValue(null);
                picked = cb;
                try { startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), OPEN); }
                catch (ActivityNotFoundException e) { picked = null; say("No file app found."); return false; }
                return true;
            }
        });
        if (state == null || web.restoreState(state) == null) web.loadUrl(HOME);
    }

    WebResourceResponse asset(String path) {
        String type = path.endsWith(".html") ? "text/html" : path.endsWith(".js") ? "text/javascript" : path.endsWith(".css") ? "text/css"
            : path.endsWith(".svg") ? "image/svg+xml" : path.endsWith(".woff2") ? "font/woff2" : "application/octet-stream";
        try { return new WebResourceResponse(type, "utf-8", getAssets().open(path)); }
        catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, null); }
    }

    /** Called by the page, because a WebView cannot download a file it made itself. */
    @JavascriptInterface public void saveBackup(String name, String json) {
        runOnUiThread(() -> {
            backup = json;
            try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name), SAVE); }
            catch (ActivityNotFoundException e) { say("No file app found."); }
        });
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (code == OPEN && picked != null) { picked.onReceiveValue(uri == null ? null : new Uri[] { uri }); picked = null; }
        if (code == SAVE && uri != null) {
            // If Android closed the app while you chose a folder, there is nothing left to write.
            if (backup == null) { say("Backup was not saved. Try again."); return; }
            try (OutputStream out = getContentResolver().openOutputStream(uri)) { out.write(backup.getBytes(StandardCharsets.UTF_8)); say("Backup saved."); }
            catch (IOException | RuntimeException e) { say("Backup was not saved. Try another folder."); }
            backup = null;
        }
    }

    @Override public void onRequestPermissionsResult(int code, String[] names, int[] results) {
        if (code != MIC || mic == null) return;
        if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) mic.grant(mic.getResources()); else mic.deny();
        mic = null;
    }

    @Override protected void onSaveInstanceState(Bundle state) { super.onSaveInstanceState(state); web.saveState(state); }
    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
    void say(String text) { Toast.makeText(this, text, Toast.LENGTH_LONG).show(); }
}
