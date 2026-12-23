package ir.yadavar.check

import ir.yadavar.check.domain.CheckKind
import ir.yadavar.check.domain.CheckStatus
import ir.yadavar.check.domain.Jalali
import ir.yadavar.check.domain.ReminderPlanner
import ir.yadavar.check.domain.ReminderProfile
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.LocalDate

class ReminderPlannerTest {
    @Test
    fun nowruz1404Is21March2025() {
        val g = Jalali.toGregorian(1404, 1, 1)
        assertEquals(2025, g.first)
        assertEquals(3, g.second)
        assertEquals(21, g.third)
    }

    @Test
    fun roundTripAKnownDay() {
        val back = Jalali.toLocalDate(1405, 9, 27)
        val again = Jalali.from(back)
        assertEquals(1405, again.jy)
        assertEquals(9, again.jm)
        assertEquals(27, again.jd)
        assertEquals(LocalDate.of(2026, 12, 18), back)
    }

    @Test
    fun strictPayableDropsSevenBelowThreshold() {
        val offsets = ReminderPlanner.offsets(CheckKind.PAYABLE, ReminderProfile.STRICT, 10, 20)
        assertFalse(offsets.contains(7))
        assertTrue(offsets.contains(3))
        assertTrue(offsets.contains(0))
    }

    @Test
    fun receivableNeverStartsAtSeven() {
        val offsets = ReminderPlanner.offsets(CheckKind.RECEIVABLE, ReminderProfile.STRICT, 500, 20)
        assertFalse(offsets.contains(7))
        assertEquals(listOf(3, 1, 0), offsets)
    }

    @Test
    fun clearedChecksHaveNoFires() {
        val fires = ReminderPlanner.plan(
            due = LocalDate.of(2026, 12, 20),
            kind = CheckKind.PAYABLE,
            profile = ReminderProfile.STRICT,
            amount = 100,
            status = CheckStatus.CLEARED,
            snoozeUntil = null,
            settings = ir.yadavar.check.domain.AppSettings(),
        )
        assertTrue(fires.isEmpty())
    }
}
