package ir.yadavar.check.reminder

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.glance.appwidget.updateAll
import ir.yadavar.check.data.AppDatabase
import ir.yadavar.check.data.SettingsStore
import ir.yadavar.check.domain.CheckStatus
import ir.yadavar.check.widget.UpcomingWidget
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Intent.ACTION_BOOT_COMPLETED && intent.action != Intent.ACTION_MY_PACKAGE_REPLACED) return
        val pending = goAsync()
        val app = context.applicationContext
        CoroutineScope(Dispatchers.IO).launch {
            try {
                val settings = SettingsStore(app).read()
                AppDatabase.get(app).checks().byStatus(CheckStatus.PENDING).forEach {
                    ReminderScheduler.sync(app, it, settings)
                }
                UpcomingWidget().updateAll(app)
            } finally {
                pending.finish()
            }
        }
    }
}
