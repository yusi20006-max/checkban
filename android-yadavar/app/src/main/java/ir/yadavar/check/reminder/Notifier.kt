package ir.yadavar.check.reminder

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import androidx.core.app.NotificationCompat
import ir.yadavar.check.MainActivity
import ir.yadavar.check.data.AppDatabase
import ir.yadavar.check.domain.CheckKind
import ir.yadavar.check.domain.CheckStatus
import ir.yadavar.check.domain.Jalali
import java.time.LocalDate
import java.util.Locale
import java.text.NumberFormat

object Notifier {
    private const val CHANNEL = "checks"

    suspend fun show(context: Context, id: String, offset: Int) {
        val entity = AppDatabase.get(context).checks().byId(id) ?: return
        if (entity.status != CheckStatus.PENDING) return
        val key = "$id:$offset:${LocalDate.now()}"
        val prefs = context.getSharedPreferences("yadavar_fired", Context.MODE_PRIVATE)
        synchronized(this) {
            if (prefs.getBoolean(key, false)) return
            prefs.edit().putBoolean(key, true).commit()
        }
        val manager = context.getSystemService(NotificationManager::class.java)
        manager.createNotificationChannel(
            NotificationChannel(CHANNEL, "یادآوری چک", NotificationManager.IMPORTANCE_HIGH).apply {
                description = "هشدار پلکانی سررسید چک"
            },
        )
        val open = PendingIntent.getActivity(
            context,
            0,
            Intent(context, MainActivity::class.java).putExtra(ReminderScheduler.EXTRA_ID, id),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        val whenText = when (offset) {
            0 -> "سررسید امروز"
            -1 -> "یادآوری موکول‌شده"
            else -> "${Jalali.fa(offset)} روز مانده"
        }
        val kind = if (entity.kind == CheckKind.PAYABLE) "پرداختی" else "دریافتی"
        val money = NumberFormat.getNumberInstance(Locale("fa", "IR")).format(entity.amount)
        val text = "${entity.party} · $money تومان · $kind · $whenText · ${Jalali.formatShort(entity.dueDate)}"
        val notification = NotificationCompat.Builder(context, CHANNEL)
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle("چک‌بان")
            .setContentText(text)
            .setStyle(NotificationCompat.BigTextStyle().bigText(text))
            .setContentIntent(open)
            .setAutoCancel(true)
            .addAction(action(context, id, CheckNotificationReceiver.ACTION_CLEAR, "پاس شد"))
            .addAction(action(context, id, CheckNotificationReceiver.ACTION_BOUNCE, "برگشتی"))
            .addAction(action(context, id, CheckNotificationReceiver.ACTION_SNOOZE, "یادآوری فردا"))
            .build()
        manager.notify(id.hashCode(), notification)
    }

    private fun action(context: Context, id: String, action: String, label: String): NotificationCompat.Action {
        val intent = Intent(context, CheckNotificationReceiver::class.java).apply {
            this.action = action
            putExtra(ReminderScheduler.EXTRA_ID, id)
        }
        val pending = PendingIntent.getBroadcast(
            context,
            (action + id).hashCode(),
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        return NotificationCompat.Action.Builder(0, label, pending).build()
    }
}
