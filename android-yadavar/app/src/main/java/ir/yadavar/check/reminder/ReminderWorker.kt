package ir.yadavar.check.reminder

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters

class ReminderWorker(context: Context, params: WorkerParameters) : CoroutineWorker(context, params) {
    override suspend fun doWork(): Result {
        val id = inputData.getString(ReminderScheduler.EXTRA_ID) ?: return Result.failure()
        val offset = inputData.getInt(ReminderScheduler.EXTRA_OFFSET, 0)
        Notifier.show(applicationContext, id, offset)
        return Result.success()
    }
}
