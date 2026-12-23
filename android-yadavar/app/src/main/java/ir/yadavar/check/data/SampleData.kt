package ir.yadavar.check.data

import ir.yadavar.check.domain.CheckKind
import ir.yadavar.check.domain.CheckStatus
import ir.yadavar.check.domain.ReminderProfile
import java.time.LocalDate
import java.util.UUID

object SampleData {
    fun checks(today: LocalDate = LocalDate.now()): List<CheckEntity> = listOf(
        item(CheckKind.PAYABLE, 245_000_000, today, "شرکت آریا سازه", "بانک ملت", ReminderProfile.STRICT, "6037991745208811", "پیش‌پرداخت اسکلت فاز ۲"),
        item(CheckKind.RECEIVABLE, 86_500_000, today.plusDays(1), "بازرگانی سپهر", "بانک پاسارگاد", ReminderProfile.STANDARD, "6219861044332209", "فاکتور دی‌ماه"),
        item(CheckKind.PAYABLE, 12_000_000, today.plusDays(2), "کارگاه چوب‌یار", "بانک صادرات", ReminderProfile.LIGHT, "6037692288110044", ""),
        item(CheckKind.PAYABLE, 310_000_000, today.plusDays(3), "علی رضایی", "بانک ملی", ReminderProfile.STRICT, "6037998811223344", "تسویه سوله"),
        item(CheckKind.RECEIVABLE, 54_000_000, today.plusDays(5), "فروشگاه نقره‌ای", "بانک سامان", ReminderProfile.STANDARD, "6219865500112233", ""),
        item(CheckKind.PAYABLE, 8_750_000, today.plusDays(6), "تعمیرگاه پارس‌موتور", "بانک تجارت", ReminderProfile.STANDARD, "6273531900288177", ""),
        item(CheckKind.PAYABLE, 120_000_000, today.plusDays(11), "شرکت رهپویان داده", "بانک ملت", ReminderProfile.STRICT, "6037994411009283", "تمدید پشتیبانی"),
        item(CheckKind.RECEIVABLE, 40_000_000, today.plusDays(18), "مهدی کرمی", "بانک ملی", ReminderProfile.LIGHT, "6037992200456712", ""),
        item(CheckKind.PAYABLE, 15_000_000, today.minusDays(4), "چاپخانه نقش", "بانک صادرات", ReminderProfile.STANDARD, "6037691002003004", "", CheckStatus.CLEARED),
        item(CheckKind.RECEIVABLE, 22_000_000, today.minusDays(12), "گالری خط", "بانک پاسارگاد", ReminderProfile.LIGHT, "6219867788001122", "برگشت به‌علت کسری حساب", CheckStatus.BOUNCED),
    )

    private fun item(
        kind: CheckKind,
        amount: Long,
        due: LocalDate,
        party: String,
        bank: String,
        profile: ReminderProfile,
        sayadi: String,
        note: String,
        status: CheckStatus = CheckStatus.PENDING,
    ) = CheckEntity(
        id = UUID.randomUUID().toString(),
        kind = kind,
        status = status,
        profile = profile,
        amount = amount,
        dueDate = due,
        party = party,
        sayadi = sayadi,
        bank = bank,
        note = note,
        snoozeUntil = null,
        createdAt = System.currentTimeMillis(),
    )
}
