package ir.yadavar.check.data

import androidx.room.Entity
import androidx.room.PrimaryKey
import ir.yadavar.check.domain.CheckKind
import ir.yadavar.check.domain.CheckStatus
import ir.yadavar.check.domain.ReminderProfile
import java.time.LocalDate

@Entity(tableName = "checks")
data class CheckEntity(
    @PrimaryKey val id: String,
    val kind: CheckKind,
    val status: CheckStatus,
    val profile: ReminderProfile,
    val amount: Long,
    val dueDate: LocalDate,
    val party: String,
    val sayadi: String,
    val bank: String,
    val note: String,
    val snoozeUntil: LocalDate?,
    val createdAt: Long,
)
