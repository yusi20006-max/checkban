package ir.yadavar.check.reminder

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.work.ExistingWorkPolicy
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.workDataOf
import ir.yadavar.check.data.CheckEntity
import ir.yadavar.check.domain.AppSettings
import ir.yadavar.check.domain.ReminderPlanner
import java.util.concurrent.TimeUnit

/**
 * نردبان یادآوری: WorkManager برای مقاومت در برابر ری‌استارت،
 * و AlarmManager.setExactAndAllowWhileIdle برای روزهای باقی‌مانده تا حد مجاز Doze.
 */
object ReminderScheduler {
    private val knownOffsets = listOf(7, 3, 1, 0, -1)

    fun sync(context: Context, entity: CheckEntity, settings: AppSettings) {
        cancel(context, entity.id)
        val plans = ReminderPlanner.plan(
            due = entity.dueDate,
            kind = entity.kind,
            profile = entity.profile,
            amount = entity.amount,
            status = entity.status,
            snoozeUntil = entity.snoozeUntil,
            settings = settings,
        )
        val alarm = context.getSystemService(AlarmManager::class.java)
        val exact = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) alarm.canScheduleExactAlarms() else true
        val now = System.currentTimeMillis()
        for (plan in plans) {
            val delay = (plan.atMillis - now).coerceAtLeast(0L)
            val work = OneTimeWorkRequestBuilder<ReminderWorker>()
                .setInitialDelay(delay, TimeUnit.MILLISECONDS)
                .setInputData(workDataOf(EXTRA_ID to entity.id, EXTRA_OFFSET to plan.offset))
                .addTag(tag(entity.id))
                .build()
            WorkManager.getInstance(context).enqueueUniqueWork(
                workName(entity.id, plan.offset),
                ExistingWorkPolicy.REPLACE,
                work,
            )
            val pending = pending(context, entity.id, plan.offset)
            if (exact) {
                alarm.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, plan.atMillis, pending)
            } else {
                alarm.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, plan.atMillis, pending)
            }
        }
    }

    fun cancel(context: Context, id: String) {
        val alarm = context.getSystemService(AlarmManager::class.java)
        for (offset in knownOffsets) alarm.cancel(pending(context, id, offset))
        WorkManager.getInstance(context).cancelAllWorkByTag(tag(id))
    }

    private fun tag(id: String) = "check-$id"
    private fun workName(id: String, offset: Int) = "reminder-$id-$offset"

    fun pending(context: Context, id: String, offset: Int): PendingIntent {
        val intent = Intent(context, CheckNotificationReceiver::class.java).apply {
            action = CheckNotificationReceiver.ACTION_FIRE
            putExtra(EXTRA_ID, id)
            putExtra(EXTRA_OFFSET, offset)
        }
        return PendingIntent.getBroadcast(
            context,
            requestCode(id, offset),
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
    }

    private fun requestCode(id: String, offset: Int): Int = (id + ":" + offset).hashCode()

    const val EXTRA_ID = "id"
    const val EXTRA_OFFSET = "offset"
}
