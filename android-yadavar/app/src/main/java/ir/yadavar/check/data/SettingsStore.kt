package ir.yadavar.check.data

import android.content.Context
import ir.yadavar.check.domain.AppSettings

class SettingsStore(context: Context) {
    private val prefs = context.applicationContext.getSharedPreferences("yadavar_settings", Context.MODE_PRIVATE)

    fun read(): AppSettings = AppSettings(
        threshold = prefs.getLong(KEY_THRESHOLD, 20_000_000L),
        quietStartMin = prefs.getInt(KEY_QUIET_START, 22 * 60),
        quietEndMin = prefs.getInt(KEY_QUIET_END, 8 * 60),
        remindMin = prefs.getInt(KEY_REMIND, 9 * 60),
    )

    fun write(settings: AppSettings) {
        prefs.edit()
            .putLong(KEY_THRESHOLD, settings.threshold)
            .putInt(KEY_QUIET_START, settings.quietStartMin)
            .putInt(KEY_QUIET_END, settings.quietEndMin)
            .putInt(KEY_REMIND, settings.remindMin)
            .apply()
    }

    companion object {
        private const val KEY_THRESHOLD = "threshold"
        private const val KEY_QUIET_START = "quiet_start"
        private const val KEY_QUIET_END = "quiet_end"
        private const val KEY_REMIND = "remind"
    }
}
