package app.foldframe;

import android.app.Activity;
import android.os.Build;
import android.content.Context;
import android.content.Intent;
import android.hardware.input.InputManager;
import android.os.Bundle;
import android.os.Vibrator;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/** Full-screen window around the game. Every file comes out of the app itself; nothing is loaded from the internet. */
public class Main extends Activity implements InputManager.InputDeviceListener {
  static final String HOST = "appassets.androidplatform.net";
  WebView web;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    WindowManager.LayoutParams lp = getWindow().getAttributes();
    lp.preferredRefreshRate = 60f;
    if (Build.VERSION.SDK_INT >= 28) try { WindowManager.LayoutParams.class.getField("layoutInDisplayCutoutMode").setInt(lp, 1); } catch (Exception e) { }
    getWindow().setAttributes(lp);
    web = new WebView(this);
    web.setBackgroundColor(0xff0c0f13);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.setVerticalScrollBarEnabled(false);
    web.setHorizontalScrollBarEnabled(false);
    web.setLongClickable(false);
    web.setHapticFeedbackEnabled(false);
    web.setOnLongClickListener(new View.OnLongClickListener() { @Override public boolean onLongClick(View v) { return true; } });
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setSupportZoom(false);
    s.setTextZoom(100);
    s.setUseWideViewPort(true);
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return serve(r); }
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return !url.startsWith("https://" + HOST + "/"); }
    });
    web.addJavascriptInterface(new Pad(), "FFPad");
    ((InputManager) getSystemService(Context.INPUT_SERVICE)).registerInputDeviceListener(this, null);
    setContentView(web);
    web.requestFocus();
    hideBars();
    checkEngine(s.getUserAgentString());
    web.loadUrl("https://" + HOST + "/index.html");
  }

  WebResourceResponse serve(WebResourceRequest r) {
    String path = r.getUrl().getPath();
    boolean mine = HOST.equals(r.getUrl().getHost());
    if (!mine && ("/health".equals(path) || "/rooms".equals(path))) return null; // online play: the game server's wake-up check goes out to the network
    if (path == null || path.equals("/")) path = "/index.html";
    if (mine && !path.contains("..")) try {
      InputStream in = getAssets().open("www" + path);
      String t = path.endsWith(".html") ? "text/html" : path.endsWith(".js") ? "text/javascript" : path.endsWith(".webp") ? "image/webp" : path.endsWith(".woff2") ? "font/woff2" : "application/octet-stream";
      Map<String, String> h = new HashMap<String, String>();
      h.put("Cache-Control", "no-cache");
      return new WebResourceResponse(t, t.startsWith("text") ? "utf-8" : null, 200, "OK", h, in);
    } catch (IOException e) { }
    return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
  }

  void checkEngine(String ua) {
    int i = ua == null ? -1 : ua.indexOf("Chrome/");
    if (i < 0) return;
    try { if (Integer.parseInt(ua.substring(i + 7, ua.indexOf('.', i))) < 95) Toast.makeText(this, "Please update Android System WebView in the Play Store. This version is too old for Foldframe.", Toast.LENGTH_LONG).show(); } catch (Exception e) { }
  }

  void hideBars() {
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
  }

  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) hideBars(); }
  @Override protected void onPause() { super.onPause(); rest(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); hideBars(); }
  @Override protected void onDestroy() { ((InputManager) getSystemService(Context.INPUT_SERVICE)).unregisterInputDeviceListener(this); web.destroy(); super.onDestroy(); }

  // ---- the controller. Read here rather than by the web component, so every phone behaves the same
  final float[] ax = new float[6];
  int held = 0, hat = 0, padId = -1;
  volatile String state = "";

  class Pad {
    @JavascriptInterface public String read() { return state; }
    @JavascriptInterface public void share(final String text) {
      runOnUiThread(new Runnable() { @Override public void run() {
        Intent i = new Intent(Intent.ACTION_SEND);
        i.setType("text/plain");
        i.putExtra(Intent.EXTRA_SUBJECT, "Foldframe stress test");
        i.putExtra(Intent.EXTRA_TEXT, text);
        try { startActivity(Intent.createChooser(i, "Share results")); } catch (Exception e) { }
      } });
    }
    @JavascriptInterface public void rumble(int ms, float k) {
      InputDevice d = InputDevice.getDevice(padId);
      if (d == null || k < .12f) return;
      Vibrator v = d.getVibrator();
      if (v != null && v.hasVibrator()) v.vibrate(Math.min(ms, 600));
    }
  }

  void send() { state = padId < 0 ? "" : ax[0] + "," + ax[1] + "," + ax[2] + "," + ax[3] + "," + ax[4] + "," + ax[5] + "," + (held | hat); }
  void rest() { java.util.Arrays.fill(ax, 0f); held = hat = 0; send(); }

  static boolean isPad(int src) { return (src & InputDevice.SOURCE_GAMEPAD) == InputDevice.SOURCE_GAMEPAD || (src & InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK; }
  static boolean isPad(KeyEvent e) { InputDevice d = e.getDevice(); return isPad(e.getSource()) || d != null && !d.isVirtual() && isPad(d.getSources()); }

  static int bit(int code) {
    switch (code) {
      case KeyEvent.KEYCODE_BUTTON_A: return 0;
      case KeyEvent.KEYCODE_BUTTON_B: return 1;
      case KeyEvent.KEYCODE_BUTTON_X: return 2;
      case KeyEvent.KEYCODE_BUTTON_Y: return 3;
      case KeyEvent.KEYCODE_BUTTON_L1: return 4;
      case KeyEvent.KEYCODE_BUTTON_R1: return 5;
      case KeyEvent.KEYCODE_BUTTON_L2: return 6;
      case KeyEvent.KEYCODE_BUTTON_R2: return 7;
      case KeyEvent.KEYCODE_BUTTON_SELECT: case KeyEvent.KEYCODE_BACK: return 8;
      case KeyEvent.KEYCODE_BUTTON_START: case KeyEvent.KEYCODE_MENU: return 9;
      case KeyEvent.KEYCODE_BUTTON_THUMBL: return 10;
      case KeyEvent.KEYCODE_BUTTON_THUMBR: return 11;
      case KeyEvent.KEYCODE_DPAD_UP: return 12;
      case KeyEvent.KEYCODE_DPAD_DOWN: return 13;
      case KeyEvent.KEYCODE_DPAD_LEFT: return 14;
      case KeyEvent.KEYCODE_DPAD_RIGHT: return 15;
      default: return -1;
    }
  }

  @Override public boolean dispatchKeyEvent(KeyEvent e) {
    if ((e.getFlags() & KeyEvent.FLAG_FALLBACK) != 0) return true;
    int b = isPad(e) ? bit(e.getKeyCode()) : -1;
    if (b < 0) return super.dispatchKeyEvent(e);
    padId = e.getDeviceId();
    if (e.getAction() == KeyEvent.ACTION_DOWN) held |= 1 << b; else if (e.getAction() == KeyEvent.ACTION_UP) held &= ~(1 << b);
    send();
    return true;
  }

  static float axis(MotionEvent e, InputDevice d, int a, int other) {
    if (d == null || d.getMotionRange(a, e.getSource()) != null) return e.getAxisValue(a);
    return e.getAxisValue(other);
  }

  @Override public boolean dispatchGenericMotionEvent(MotionEvent e) {
    if ((e.getSource() & InputDevice.SOURCE_JOYSTICK) != InputDevice.SOURCE_JOYSTICK || e.getAction() != MotionEvent.ACTION_MOVE) return super.dispatchGenericMotionEvent(e);
    InputDevice d = e.getDevice();
    padId = e.getDeviceId();
    ax[0] = e.getAxisValue(MotionEvent.AXIS_X);
    ax[1] = e.getAxisValue(MotionEvent.AXIS_Y);
    ax[2] = axis(e, d, MotionEvent.AXIS_Z, MotionEvent.AXIS_RX);
    ax[3] = axis(e, d, MotionEvent.AXIS_RZ, MotionEvent.AXIS_RY);
    ax[4] = Math.max(0f, Math.max(e.getAxisValue(MotionEvent.AXIS_LTRIGGER), e.getAxisValue(MotionEvent.AXIS_BRAKE)));
    ax[5] = Math.max(0f, Math.max(e.getAxisValue(MotionEvent.AXIS_RTRIGGER), e.getAxisValue(MotionEvent.AXIS_GAS)));
    float hx = e.getAxisValue(MotionEvent.AXIS_HAT_X), hy = e.getAxisValue(MotionEvent.AXIS_HAT_Y);
    hat = (hy < -.5f ? 1 << 12 : 0) | (hy > .5f ? 1 << 13 : 0) | (hx < -.5f ? 1 << 14 : 0) | (hx > .5f ? 1 << 15 : 0);
    send();
    return true;
  }

  @Override public void onInputDeviceAdded(int id) { }
  @Override public void onInputDeviceChanged(int id) { }
  @Override public void onInputDeviceRemoved(int id) { if (id == padId) { padId = -1; rest(); } }

  /** Back pauses the fight or closes a panel first, and only leaves from the hangar. */
  @Override public void onBackPressed() {
    web.evaluateJavascript("window.ffBack?ffBack():'exit'", new ValueCallback<String>() {
      @Override public void onReceiveValue(String v) { if (v == null || v.contains("exit") || v.equals("null")) moveTaskToBack(true); }
    });
  }
}
