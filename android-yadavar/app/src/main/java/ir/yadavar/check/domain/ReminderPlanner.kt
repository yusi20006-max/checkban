package ir.yadavar.check.domain

import java.time.LocalDate
import java.time.ZoneId

enum class CheckKind { PAYABLE, RECEIVABLE }
enum class CheckStatus { PENDING, CLEARED, BOUNCED }
enum class ReminderProfile { STRICT, STANDARD, LIGHT }

data class AppSettings(
    val threshold: Long = 20_000_000L,
    val quietStartMin: Int = 22 * 60,
    val quietEndMin: Int = 8 * 60,
    val remindMin: Int = 9 * 60,
)

data class FirePlan(
    val atMillis: Long,
    /** روزهای قبل از سررسید؛ ۱- یعنی یادآوری موکول‌شده. */
    val offset: Int,
)

object ReminderPlanner {
    fun offsets(kind: CheckKind, profile: ReminderProfile, amount: Long, threshold: Long): List<Int> {
        val base = when (profile) {
            ReminderProfile.STRICT -> listOf(7, 3, 1, 0)
            ReminderProfile.STANDARD -> listOf(3, 1, 0)
            ReminderProfile.LIGHT -> listOf(1, 0)
        }
        var offsets = if (kind == CheckKind.RECEIVABLE) base.filter { it <= 3 } else base
        if (kind == CheckKind.RECEIVABLE && profile != ReminderProfile.LIGHT && 3 !in offsets) {
            offsets = listOf(3) + offsets
        }
        if (amount < threshold) offsets = offsets.filter { it != 7 }
        if (0 !in offsets) offsets = offsets + 0
        return offsets.distinct().sortedDescending()
    }

    fun plan(
        due: LocalDate,
        kind: CheckKind,
        profile: ReminderProfile,
        amount: Long,
        status: CheckStatus,
        snoozeUntil: LocalDate?,
        settings: AppSettings,
        nowMillis: Long = System.currentTimeMillis(),
        zone: ZoneId = ZoneId.systemDefault(),
    ): List<FirePlan> {
        if (status != CheckStatus.PENDING) return emptyList()
        val dates = LinkedHashMap<LocalDate, Int>()
        for (offset in offsets(kind, profile, amount, settings.threshold)) {
            val date = due.minusDays(offset.toLong())
            if (snoozeUntil != null && date < snoozeUntil) continue
            dates.putIfAbsent(date, offset)
        }
        if (snoozeUntil != null && snoozeUntil !in dates) dates[snoozeUntil] = -1
        return dates.map { (date, offset) ->
            FirePlan(clockMillis(date, settings, zone), offset)
        }.filter { it.atMillis > nowMillis }
    }

    fun clockMillis(date: LocalDate, settings: AppSettings, zone: ZoneId = ZoneId.systemDefault()): Long {
        var day = date
        var minute = settings.remindMin
        if (inQuiet(minute, settings.quietStartMin, settings.quietEndMin)) {
            if (settings.quietStartMin > settings.quietEndMin && minute >= settings.quietStartMin) {
                day = day.plusDays(1)
            }
            minute = settings.quietEndMin
        }
        return day.atTime(minute / 60, minute % 60).atZone(zone).toInstant().toEpochMilli()
    }

    fun inQuiet(minute: Int, start: Int, end: Int): Boolean {
        if (start == end) return false
        if (start < end) return minute in start until end
        return minute >= start || minute < end
    }

    fun sevenDaySkipped(kind: CheckKind, profile: ReminderProfile, amount: Long, threshold: Long): String? {
        val full = offsets(kind, profile, Long.MAX_VALUE, 0)
        if (7 !in full && profile != ReminderProfile.STRICT) return null
        if (profile != ReminderProfile.STRICT) return null
        if (kind == CheckKind.RECEIVABLE) return "دریافتی از ۳ روز قبل یادآوری می‌شود، نه ۷ روز."
        if (amount < threshold) return "مبلغ زیر آستانه است؛ هشدار ۷ روز خاموش شد."
        return null
    }
}
