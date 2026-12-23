package ir.yadavar.check.data

import androidx.room.TypeConverter
import ir.yadavar.check.domain.CheckKind
import ir.yadavar.check.domain.CheckStatus
import ir.yadavar.check.domain.ReminderProfile
import java.time.LocalDate

class Converters {
    @TypeConverter fun kindTo(v: CheckKind?): String? = v?.name
    @TypeConverter fun kindFrom(v: String?): CheckKind? = v?.let { CheckKind.valueOf(it) }

    @TypeConverter fun statusTo(v: CheckStatus?): String? = v?.name
    @TypeConverter fun statusFrom(v: String?): CheckStatus? = v?.let { CheckStatus.valueOf(it) }

    @TypeConverter fun profileTo(v: ReminderProfile?): String? = v?.name
    @TypeConverter fun profileFrom(v: String?): ReminderProfile? = v?.let { ReminderProfile.valueOf(it) }

    @TypeConverter fun dateTo(v: LocalDate?): Long? = v?.toEpochDay()
    @TypeConverter fun dateFrom(v: Long?): LocalDate? = v?.let { LocalDate.ofEpochDay(it) }
}
