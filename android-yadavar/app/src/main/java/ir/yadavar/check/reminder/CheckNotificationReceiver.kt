package ir.yadavar.check.reminder

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import ir.yadavar.check.data.CheckRepository
import ir.yadavar.check.domain.CheckStatus
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class CheckNotificationReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val id = intent.getStringExtra(ReminderScheduler.EXTRA_ID) ?: return
        val pending = goAsync()
        val app = context.applicationContext
        CoroutineScope(Dispatchers.IO).launch {
            try {
                val repo = CheckRepository.get(app)
                when (intent.action) {
                    ACTION_FIRE -> Notifier.show(app, id, intent.getIntExtra(ReminderScheduler.EXTRA_OFFSET, 0))
                    ACTION_CLEAR -> repo.setStatus(id, CheckStatus.CLEARED)
                    ACTION_BOUNCE -> repo.setStatus(id, CheckStatus.BOUNCED)
                    ACTION_SNOOZE -> repo.snoozeTomorrow(id)
                }
            } finally {
                pending.finish()
            }
        }
    }

    companion object {
        const val ACTION_FIRE = "ir.yadavar.check.FIRE"
        const val ACTION_CLEAR = "ir.yadavar.check.CLEAR"
        const val ACTION_BOUNCE = "ir.yadavar.check.BOUNCE"
        const val ACTION_SNOOZE = "ir.yadavar.check.SNOOZE"
    }
}
