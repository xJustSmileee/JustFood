package de.privat.justfood

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.net.ConnectivityManager
import android.os.Build
import android.util.Log
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.util.concurrent.Executors

// Sucht auf GitHub nach einer neueren App, laedt sie nach dem Antippen und uebergibt sie der Android-Installation.
object Updates {
    private const val INFO = "https://xjustsmileee.github.io/JustFood/android.json"
    private const val SOURCE = "https://github.com/xJustSmileee/JustFood/releases/download/"
    private val worker = Executors.newSingleThreadExecutor()
    @Volatile private var info: JSONObject? = null
    @Volatile private var busy = false
    @Volatile var report: ((JSONObject) -> Unit)? = null

    fun say(state: String, fill: JSONObject.() -> Unit = {}) {
        val o = JSONObject().put("s", state)
        o.fill()
        report?.invoke(o)
    }

    private fun file(c: Context) = File(c.cacheDir, "update.apk")
    private fun own(c: Context) = c.packageManager.getPackageInfo(c.packageName, 0).longVersionCode

    private fun connect(u: String): HttpURLConnection {
        val h = URL(u).openConnection() as HttpURLConnection
        h.connectTimeout = 15000
        h.readTimeout = 30000
        h.useCaches = false
        h.setRequestProperty("User-Agent", "JustFood")
        if (h.responseCode != 200) { h.disconnect(); throw java.io.IOException("HTTP " + h.responseCode) }
        return h
    }

    fun check(c: Context) {
        if (busy) return
        worker.execute {
            try {
                file(c).delete()
                val h = connect(INFO + "?t=" + System.currentTimeMillis())
                val o = JSONObject(h.inputStream.use { String(it.readBytes()) })
                if (o.getLong("code") > own(c) && o.getString("url").startsWith(SOURCE)) {
                    info = o
                    val metered = c.getSystemService(ConnectivityManager::class.java).isActiveNetworkMetered
                    say("da") { put("v", o.getString("version")); put("mb", o.getLong("size") / 1000000); put("neu", o.optString("neu")); put("mobil", metered) }
                } else { info = null; say("aktuell") }
            } catch (e: Exception) { Log.w("JustFood", "Update suchen: $e", e); say("offline") }
        }
    }

    fun allowed(c: Context) = c.packageManager.canRequestPackageInstalls()

    fun fetch(c: Context) {
        val o = info ?: return say("fehler")
        if (busy) return
        busy = true
        worker.execute {
            try {
                val f = file(c)
                if (!valid(c, f, o)) {
                    download(o, f)
                    if (!valid(c, f, o)) throw SecurityException("Datei passt nicht")
                }
                install(c, f)
            } catch (e: Exception) {
                Log.w("JustFood", "Update laden: $e", e)
                file(c).delete()
                say("fehler")
            } finally { busy = false }
        }
    }

    private fun download(o: JSONObject, f: File) {
        val size = o.getLong("size")
        val h = connect(o.getString("url"))
        if (h.url.protocol != "https") throw SecurityException("Unsichere Adresse")
        var done = 0L
        var last = -1L
        h.inputStream.use { i ->
            f.outputStream().use { out ->
                val b = ByteArray(65536)
                while (true) {
                    val n = i.read(b)
                    if (n < 0) break
                    done += n
                    if (done > size) throw SecurityException("Datei zu gross")
                    out.write(b, 0, n)
                    val p = done * 100 / size
                    if (p != last) { last = p; say("laden") { put("p", p) } }
                }
            }
        }
    }

    // Pruefsumme, Paketname und Version muessen stimmen. Den Schluessel prueft Android bei der Installation selbst.
    private fun valid(c: Context, f: File, o: JSONObject): Boolean {
        if (!f.exists() || f.length() != o.getLong("size")) return false
        val d = MessageDigest.getInstance("SHA-256")
        f.inputStream().use { i ->
            val b = ByteArray(65536)
            while (true) { val n = i.read(b); if (n < 0) break; d.update(b, 0, n) }
        }
        val hex = d.digest().joinToString("") { "%02x".format(it) }
        if (!hex.equals(o.getString("sha256"), true)) return false
        val p = c.packageManager.getPackageArchiveInfo(f.path, 0) ?: return false
        return p.packageName == c.packageName && p.longVersionCode > own(c)
    }

    private fun install(c: Context, f: File) {
        say("installieren")
        val pi = c.packageManager.packageInstaller
        for (s in pi.mySessions) try { pi.abandonSession(s.sessionId) } catch (e: Exception) { Log.w("JustFood", "Alte Sitzung", e) }
        val p = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL)
        p.setAppPackageName(c.packageName)
        p.setSize(f.length())
        val id = pi.createSession(p)
        pi.openSession(id).use { s ->
            s.openWrite("justfood", 0, f.length()).use { out ->
                f.inputStream().use { it.copyTo(out, 65536) }
                s.fsync(out)
            }
            val flags = PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0)
            c.getSharedPreferences("update", Context.MODE_PRIVATE).edit().putBoolean("neu", true).commit()
            s.commit(PendingIntent.getBroadcast(c, id, Intent(c, UpdateReceiver::class.java), flags).intentSender)
        }
    }
}

// Nicht exportiert: nur das System meldet sich hier mit dem Stand der Installation
class UpdateReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) {
        when (i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)) {
            PackageInstaller.STATUS_PENDING_USER_ACTION -> {
                @Suppress("DEPRECATION")
                val ask = i.getParcelableExtra<Intent>(Intent.EXTRA_INTENT)
                try { c.startActivity(ask!!.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (e: Exception) { Log.w("JustFood", "Installation", e); Updates.say("fehler") }
            }
            PackageInstaller.STATUS_SUCCESS -> Unit
            PackageInstaller.STATUS_FAILURE_ABORTED -> Updates.say("abbruch")
            else -> { Log.w("JustFood", "Installation: " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE)); Updates.say("fehler") }
        }
    }
}
