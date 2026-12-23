package ir.yadavar.check.data

import android.content.Context
import androidx.glance.appwidget.updateAll
import ir.yadavar.check.domain.CheckStatus
import ir.yadavar.check.reminder.ReminderScheduler
import ir.yadavar.check.widget.UpcomingWidget
import kotlinx.coroutines.flow.Flow
import ir.yadavar.check.domain.ReminderPlanner
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.util.UUID

class CheckRepository private constructor(private val app: Context) {
    private val dao = AppDatabase.get(app).checks()
    private val settingsStore = SettingsStore(app)

    fun observe(): Flow<List<CheckEntity>> = dao.observeAll()

    fun readSettings() = settingsStore.read()

    suspend fun add(
        kind: ir.yadavar.check.domain.CheckKind,
        amount: Long,
        due: LocalDate,
        party: String,
        sayadi: String,
        bank: String,
        note: String,
        profile: ir.yadavar.check.domain.ReminderProfile,
    ) {
        upsert(
            CheckEntity(
                id = UUID.randomUUID().toString(),
                kind = kind,
                status = CheckStatus.PENDING,
                profile = profile,
                amount = amount,
                dueDate = due,
                party = party.trim(),
                sayadi = sayadi.filter { it.isDigit() },
                bank = bank.trim(),
                note = note.trim(),
                snoozeUntil = null,
                createdAt = System.currentTimeMillis(),
            ),
        )
    }

    suspend fun setStatus(id: String, status: CheckStatus) {
        val current = dao.byId(id) ?: return
        upsert(current.copy(status = status, snoozeUntil = if (status == CheckStatus.PENDING) current.snoozeUntil else null))
    }

    suspend fun snoozeTo(id: String, until: LocalDate) {
        val current = dao.byId(id) ?: return
        if (current.status != CheckStatus.PENDING) return
        upsert(current.copy(snoozeUntil = until))
    }

    suspend fun snoozeTomorrow(id: String) {
        snoozeTo(id, LocalDate.now().plusDays(1))
    }

    suspend fun snoozeNext(id: String) {
        val current = dao.byId(id) ?: return
        if (current.status != CheckStatus.PENDING) return
        val settings = settingsStore.read()
        val zone = ZoneId.systemDefault()
        val today = LocalDate.now()
        val next = ReminderPlanner.plan(
            due = current.dueDate,
            kind = current.kind,
            profile = current.profile,
            amount = current.amount,
            status = current.status,
            snoozeUntil = null,
            settings = settings,
            zone = zone,
        ).map { Instant.ofEpochMilli(it.atMillis).atZone(zone).toLocalDate() }
            .filter { it > today }
            .minOrNull() ?: today.plusDays(1)
        snoozeTo(id, next)
    }

    suspend fun delete(id: String) {
        ReminderScheduler.cancel(app, id)
        dao.delete(id)
        UpcomingWidget().updateAll(app)
    }

    suspend fun replaceAll(checks: List<CheckEntity>, settings: ir.yadavar.check.domain.AppSettings?) {
        val previous = dao.byStatus(CheckStatus.PENDING)
        previous.forEach { ReminderScheduler.cancel(app, it.id) }
        dao.deleteAll()
        dao.upsertAll(checks)
        if (settings != null) settingsStore.write(settings)
        val current = settingsStore.read()
        checks.filter { it.status == CheckStatus.PENDING }.forEach { ReminderScheduler.sync(app, it, current) }
        UpcomingWidget().updateAll(app)
    }

    suspend fun updateSettings(settings: ir.yadavar.check.domain.AppSettings) {
        settingsStore.write(settings)
        dao.byStatus(CheckStatus.PENDING).forEach { ReminderScheduler.sync(app, it, settings) }
    }

    suspend fun resetSample() {
        replaceAll(SampleData.checks(), ir.yadavar.check.domain.AppSettings())
    }

    private suspend fun upsert(entity: CheckEntity) {
        dao.upsert(entity)
        ReminderScheduler.sync(app, entity, settingsStore.read())
        UpcomingWidget().updateAll(app)
    }

    companion object {
        @Volatile private var instance: CheckRepository? = null
        fun get(context: Context): CheckRepository =
            instance ?: synchronized(this) {
                instance ?: CheckRepository(context.applicationContext).also { instance = it }
            }
    }
}
