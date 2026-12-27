package de.privat.justfood

import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar

object Alarms {
    private const val CHANNEL = "erinnerungen"
    private fun prefs(c: Context) = c.getSharedPreferences("alarme", Context.MODE_PRIVATE)
    private fun list(c: Context): JSONArray =
        try { JSONArray(prefs(c).getString("liste", "[]")) } catch (e: Exception) { JSONArray() }

    private fun pending(c: Context, id: Int): PendingIntent = PendingIntent.getBroadcast(
        c, id, Intent(c, AlarmReceiver::class.java).putExtra("id", id),
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )

    fun replace(c: Context, json: String) {
        val neu = JSONArray(json)
        val am = c.getSystemService(AlarmManager::class.java)
        val alt = list(c)
        for (i in 0 until alt.length()) am.cancel(pending(c, alt.getJSONObject(i).getInt("id")))
        prefs(c).edit().putString("liste", neu.toString()).commit()
        scheduleAll(c)
    }

    fun scheduleAll(c: Context) {
        val l = list(c)
        for (i in 0 until l.length()) schedule(c, l.getJSONObject(i))
    }

    private fun schedule(c: Context, o: JSONObject) {
        val now = System.currentTimeMillis()
        val at: Long
        if (o.has("at")) {
            at = o.getLong("at")
            if (at <= now) return
        } else {
            val p = o.getString("t").split(":")
            val cal = Calendar.getInstance()
            cal.set(Calendar.HOUR_OF_DAY, p[0].toInt())
            cal.set(Calendar.MINUTE, p[1].toInt())
            cal.set(Calendar.SECOND, 0)
            cal.set(Calendar.MILLISECOND, 0)
            if (cal.timeInMillis <= now) cal.add(Calendar.DAY_OF_YEAR, 1)
            at = cal.timeInMillis
        }
        val am = c.getSystemService(AlarmManager::class.java)
        val pi = pending(c, o.getInt("id"))
        if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms())
            am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi)
        else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi)
    }

    fun fire(c: Context, id: Int) {
        val l = list(c)
        for (i in 0 until l.length()) {
            val o = l.getJSONObject(i)
            if (o.getInt("id") != id) continue
            show(c, o)
            schedule(c, o)
        }
    }

    fun channel(c: Context) {
        val ch = NotificationChannel(CHANNEL, "Erinnerungen", NotificationManager.IMPORTANCE_HIGH)
        ch.description = "Mahlzeiten, Wasser, Wiegen und Fasten"
        ch.enableVibration(true)
        c.getSystemService(NotificationManager::class.java).createNotificationChannel(ch)
    }

    fun show(c: Context, o: JSONObject) {
        channel(c)
        val open = PendingIntent.getActivity(
            c, 0, Intent(c, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val n = Notification.Builder(c, CHANNEL)
            .setSmallIcon(R.drawable.ic_note)
            .setColor(c.getColor(R.color.accent))
            .setContentTitle(o.getString("title"))
            .setContentText(o.getString("text"))
            .setContentIntent(open)
            .setAutoCancel(true)
            .build()
        c.getSystemService(NotificationManager::class.java).notify(o.getInt("id"), n)
    }
}

class AlarmReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) = Alarms.fire(c, i.getIntExtra("id", 0))
}

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) {
        Alarms.scheduleAll(c)
        val p = c.getSharedPreferences("update", Context.MODE_PRIVATE)
        if (i.action == Intent.ACTION_MY_PACKAGE_REPLACED && p.getBoolean("neu", false)) {
            p.edit().clear().commit()
            Alarms.show(c, JSONObject().put("id", 95).put("title", "JustFood ist aktualisiert").put("text", "Tippe hier, um die App wieder zu öffnen."))
        }
    }
}
