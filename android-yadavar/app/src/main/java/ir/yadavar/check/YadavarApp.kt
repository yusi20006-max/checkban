package ir.yadavar.check

import android.app.Application
import androidx.glance.appwidget.updateAll
import ir.yadavar.check.data.AppDatabase
import ir.yadavar.check.data.SampleData
import ir.yadavar.check.data.SettingsStore
import ir.yadavar.check.domain.CheckStatus
import ir.yadavar.check.reminder.ReminderScheduler
import ir.yadavar.check.widget.UpcomingWidget
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

class YadavarApp : Application() {
    override fun onCreate() {
        super.onCreate()
        val app = this
        CoroutineScope(SupervisorJob() + Dispatchers.IO).launch {
            val db = AppDatabase.get(app)
            if (db.checks().count() == 0) db.checks().upsertAll(SampleData.checks())
            val settings = SettingsStore(app).read()
            db.checks().byStatus(CheckStatus.PENDING).forEach { ReminderScheduler.sync(app, it, settings) }
            UpcomingWidget().updateAll(app)
        }
    }
}
