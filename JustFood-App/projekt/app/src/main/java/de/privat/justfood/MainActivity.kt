package de.privat.justfood

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.ContentValues
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.MediaStore
import android.util.AtomicFile
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import java.io.ByteArrayInputStream
import java.io.File

private const val HOST = "appassets.androidplatform.net"
private const val START = "https://$HOST/index.html"

class MainActivity : Activity() {
    private lateinit var web: WebView
    private lateinit var root: FrameLayout
    private var files: ValueCallback<Array<Uri>>? = null
    private var camera: PermissionRequest? = null

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        Alarms.channel(this)
        root = FrameLayout(this)
        web = WebView(this)
        root.addView(web, FrameLayout.LayoutParams(-1, -1))
        setContentView(root)
        if (Build.VERSION.SDK_INT >= 30) {
            window.setDecorFitsSystemWindows(false)
            root.setOnApplyWindowInsetsListener { v, i ->
                val r = i.getInsets(WindowInsets.Type.systemBars() or WindowInsets.Type.ime() or WindowInsets.Type.displayCutout())
                v.setPadding(r.left, r.top, r.right, r.bottom)
                WindowInsets.CONSUMED
            }
        }
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.settings.allowFileAccess = false
        web.settings.allowContentAccess = true
        web.settings.mediaPlaybackRequiresUserGesture = false
        web.settings.textZoom = 100
        web.overScrollMode = View.OVER_SCROLL_NEVER
        web.addJavascriptInterface(Bridge(), "JustFoodNative")
        web.webViewClient = object : WebViewClient() {
            // Nur die eingebaute Seite laden; sie laeuft unter einer sicheren Adresse, damit die Kamera funktioniert.
            override fun shouldInterceptRequest(v: WebView, r: WebResourceRequest): WebResourceResponse? {
                if (r.url.host != HOST) return null
                if (r.url.path == "/index.html") return WebResourceResponse("text/html", "utf-8", assets.open("index.html"))
                // Dateien der Essens-Erkennung
                val m = Regex("/ki/([a-z-]+\\.(js|mjs|wasm|onnx))").matchEntire(r.url.path ?: "")
                if (m != null) try { return WebResourceResponse("application/octet-stream", null, assets.open("ki/" + m.groupValues[1])) } catch (e: java.io.IOException) { }
                return WebResourceResponse("text/plain", "utf-8", 404, "Not Found", emptyMap(), ByteArrayInputStream(ByteArray(0)))
            }
            override fun shouldOverrideUrlLoading(v: WebView, r: WebResourceRequest): Boolean = r.url.host != HOST
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(r: PermissionRequest) {
                if (r.origin.host != HOST || !r.resources.contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) { r.deny(); return }
                if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) grantCamera(r)
                else { camera = r; requestPermissions(arrayOf(Manifest.permission.CAMERA), 2) }
            }
            override fun onShowFileChooser(v: WebView, cb: ValueCallback<Array<Uri>>, p: FileChooserParams): Boolean {
                files?.onReceiveValue(null)
                files = cb
                val image = p.acceptTypes.any { it.startsWith("image") }
                val i = Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(if (image) "image/*" else "*/*")
                return try { startActivityForResult(i, 1); true } catch (e: Exception) { files = null; false }
            }
        }
        Updates.report = { o -> runOnUiThread { if (o.optString("s") != "laden") window.clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); if (!isDestroyed) web.evaluateJavascript("window.justfoodUpdate&&justfoodUpdate($o)", null) } }
        web.loadUrl(START)
    }

    private fun grantCamera(r: PermissionRequest) = r.grant(arrayOf(PermissionRequest.RESOURCE_VIDEO_CAPTURE))

    override fun onRequestPermissionsResult(code: Int, p: Array<out String>, g: IntArray) {
        super.onRequestPermissionsResult(code, p, g)
        if (code != 2) return
        val r = camera ?: return
        camera = null
        if (g.isNotEmpty() && g[0] == PackageManager.PERMISSION_GRANTED) grantCamera(r) else r.deny()
    }

    @Deprecated("Einfacher Weg ohne Zusatzbibliothek")
    override fun onActivityResult(code: Int, result: Int, data: Intent?) {
        super.onActivityResult(code, result, data)
        if (code != 1) return
        val u = if (result == RESULT_OK) data?.data else null
        files?.onReceiveValue(if (u != null) arrayOf(u) else null)
        files = null
    }

    @Deprecated("Einfacher Weg ohne Zusatzbibliothek")
    override fun onBackPressed() {
        web.evaluateJavascript("window.justfoodBack?justfoodBack():false") { if (it != "true") moveTaskToBack(true) }
    }

    override fun onDestroy() {
        Updates.report = null
        root.removeAllViews()
        web.destroy()
        super.onDestroy()
    }

    inner class Bridge {
        private val main = AtomicFile(File(filesDir, "justfood.json"))
        private val old = AtomicFile(File(filesDir, "justfood-vorher.json"))
        private var copied = false

        private fun put(f: AtomicFile, b: ByteArray) {
            val o = f.startWrite()
            try { o.write(b); f.finishWrite(o) } catch (e: Exception) { f.failWrite(o) }
        }

        @JavascriptInterface
        fun save(json: String) {
            synchronized(this) {
                try {
                    if (!copied && main.baseFile.exists()) put(old, main.readFully())
                    copied = true
                    put(main, json.toByteArray())
                } catch (e: Exception) { android.util.Log.e("JustFood", "Speichern", e) }
            }
        }

        @JavascriptInterface
        fun load(): String {
            for (f in listOf(main, old)) {
                try {
                    val t = String(f.readFully())
                    org.json.JSONObject(t)
                    return t
                } catch (e: Exception) { continue }
            }
            return ""
        }

        @JavascriptInterface
        fun setReminders(json: String) {
            try { Alarms.replace(applicationContext, json) } catch (e: Exception) { android.util.Log.e("JustFood", "Alarme", e) }
        }

        @JavascriptInterface
        fun updateCheck() = Updates.check(applicationContext)

        @JavascriptInterface
        fun updateAllowed(): Boolean = Updates.allowed(applicationContext)

        @JavascriptInterface
        fun updateAllow() = runOnUiThread {
            try { startActivity(Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:$packageName"))) } catch (e: Exception) { android.util.Log.w("JustFood", "Einstellung", e) }
        }

        @JavascriptInterface
        fun updateGet() = runOnUiThread {
            window.addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            Updates.fetch(applicationContext)
        }

        @JavascriptInterface
        fun askNotify() = runOnUiThread {
            if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 3)
        }

        @JavascriptInterface
        fun bars(dark: Boolean, color: String) = runOnUiThread {
            root.setBackgroundColor(try { Color.parseColor(color) } catch (e: Exception) { if (dark) Color.BLACK else Color.WHITE })
            if (Build.VERSION.SDK_INT >= 30) {
                val m = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS or WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS
                window.insetsController?.setSystemBarsAppearance(if (dark) 0 else m, m)
            }
        }

        @JavascriptInterface
        fun exportFile(name: String, text: String, mime: String): Boolean {
            return try {
                val v = ContentValues()
                v.put(MediaStore.MediaColumns.DISPLAY_NAME, name)
                v.put(MediaStore.MediaColumns.MIME_TYPE, mime)
                v.put(MediaStore.MediaColumns.RELATIVE_PATH, "Documents/JustFood")
                val u = contentResolver.insert(MediaStore.Files.getContentUri("external"), v)!!
                contentResolver.openOutputStream(u)!!.use { it.write(text.toByteArray()) }
                true
            } catch (e: Exception) { false }
        }
    }
}
