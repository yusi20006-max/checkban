package ir.yadavar.check.ui

import ir.yadavar.check.domain.CheckKind
import ir.yadavar.check.domain.CheckStatus
import ir.yadavar.check.domain.Jalali
import ir.yadavar.check.domain.ReminderProfile
import java.text.NumberFormat
import java.time.LocalDate
import java.time.temporal.ChronoUnit
import java.util.Locale

fun faAmount(amount: Long): String =
    NumberFormat.getNumberInstance(Locale("fa", "IR")).format(amount)

fun kindLabel(kind: CheckKind) = if (kind == CheckKind.PAYABLE) "پرداختی" else "دریافتی"

fun statusLabel(status: CheckStatus) = when (status) {
    CheckStatus.PENDING -> "در جریان"
    CheckStatus.CLEARED -> "پاس‌شده"
    CheckStatus.BOUNCED -> "برگشتی"
}

fun profileLabel(profile: ReminderProfile) = when (profile) {
    ReminderProfile.STRICT -> "حساس"
    ReminderProfile.STANDARD -> "استاندارد"
    ReminderProfile.LIGHT -> "سبک"
}

fun profileHint(profile: ReminderProfile) = when (profile) {
    ReminderProfile.STRICT -> "۷، ۳ و ۱ روز قبل + روز سررسید"
    ReminderProfile.STANDARD -> "۳ و ۱ روز قبل + روز سررسید"
    ReminderProfile.LIGHT -> "۱ روز قبل + روز سررسید"
}

fun dueLabel(due: LocalDate, today: LocalDate = LocalDate.now()): Pair<String, Boolean> {
    val d = ChronoUnit.DAYS.between(today, due).toInt()
    return when {
        d < 0 -> {
            val n = -d
            (if (n == 1) "۱ روز گذشته" else "${Jalali.fa(n)} روز گذشته") to true
        }
        d == 0 -> "سررسید امروز" to true
        d == 1 -> "فردا" to false
        else -> "${Jalali.fa(d)} روز مانده" to false
    }
}

fun clockLabel(min: Int): String = "%02d:%02d".format(min / 60, min % 60)
