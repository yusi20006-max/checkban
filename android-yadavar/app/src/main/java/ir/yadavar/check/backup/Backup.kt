package ir.yadavar.check.backup

import ir.yadavar.check.data.CheckEntity
import ir.yadavar.check.domain.AppSettings
import ir.yadavar.check.domain.CheckKind
import ir.yadavar.check.domain.CheckStatus
import ir.yadavar.check.domain.ReminderProfile
import org.json.JSONArray
import org.json.JSONObject
import java.time.LocalDate

/** JSON هم‌خوان با نسخهٔ وب: kind/status کوچک، ساعت‌ها به‌صورت HH:mm. */
object Backup {
    fun toJson(checks: List<CheckEntity>, settings: AppSettings): String {
        val root = JSONObject()
        root.put("version", 1)
        root.put(
            "settings",
            JSONObject()
                .put("threshold", settings.threshold)
                .put("quietStart", clock(settings.quietStartMin))
                .put("quietEnd", clock(settings.quietEndMin))
                .put("remindAt", clock(settings.remindMin)),
        )
        val arr = JSONArray()
        checks.forEach { c ->
            arr.put(
                JSONObject()
                    .put("id", c.id)
                    .put("kind", if (c.kind == CheckKind.PAYABLE) "payable" else "receivable")
                    .put("status", c.status.name.lowercase())
                    .put("profile", c.profile.name)
                    .put("amount", c.amount)
                    .put("due", c.dueDate.toString())
                    .put("party", c.party)
                    .put("sayadi", c.sayadi)
                    .put("bank", c.bank)
                    .put("note", c.note)
                    .put("snoozeUntil", c.snoozeUntil?.toString())
                    .put("createdAt", c.createdAt),
            )
        }
        root.put("checks", arr)
        return root.toString(2)
    }

    fun toCsv(checks: List<CheckEntity>): String {
        val sb = StringBuilder("\uFEFFid,kind,status,amount,due,party,sayadi,bank,profile,note\n")
        checks.forEach { c ->
            sb.append(
                listOf(
                    c.id,
                    if (c.kind == CheckKind.PAYABLE) "payable" else "receivable",
                    c.status.name.lowercase(),
                    c.amount.toString(),
                    c.dueDate.toString(),
                    c.party,
                    c.sayadi,
                    c.bank,
                    c.profile.name,
                    c.note,
                ).joinToString(",") { cell ->
                    if (cell.any { it == ',' || it == '"' || it == '\n' }) "\"${cell.replace("\"", "\"\"")}\"" else cell
                },
            )
            sb.append('\n')
        }
        return sb.toString()
    }

    fun fromJson(raw: String): Pair<List<CheckEntity>, AppSettings?> {
        val root = JSONObject(raw)
        val settings = if (root.has("settings")) readSettings(root.getJSONObject("settings")) else null
        val arr = root.getJSONArray("checks")
        val checks = buildList {
            for (i in 0 until arr.length()) add(readCheck(arr.getJSONObject(i)))
        }
        return checks to settings
    }

    private fun readSettings(s: JSONObject) = AppSettings(
        threshold = s.optLong("threshold", 20_000_000L),
        quietStartMin = clockOf(s, "quietStart", "quietStartMin", 22 * 60),
        quietEndMin = clockOf(s, "quietEnd", "quietEndMin", 8 * 60),
        remindMin = clockOf(s, "remindAt", "remindMin", 9 * 60),
    )

    private fun readCheck(o: JSONObject) = CheckEntity(
        id = o.getString("id"),
        kind = kindOf(o.getString("kind")),
        status = statusOf(o.optString("status", "pending")),
        profile = profileOf(o.optString("profile", "STANDARD")),
        amount = o.getLong("amount"),
        dueDate = LocalDate.parse(o.getString("due")),
        party = o.getString("party"),
        sayadi = o.optString("sayadi"),
        bank = o.optString("bank"),
        note = o.optString("note"),
        snoozeUntil = o.optString("snoozeUntil", "").takeIf { it.isNotBlank() && it != "null" }?.let(LocalDate::parse),
        createdAt = when (val created = o.opt("createdAt")) {
            is Number -> created.toLong()
            is String -> created.toLongOrNull() ?: System.currentTimeMillis()
            else -> System.currentTimeMillis()
        },
    )

    private fun kindOf(raw: String) = when (raw.lowercase()) {
        "payable" -> CheckKind.PAYABLE
        "receivable" -> CheckKind.RECEIVABLE
        else -> CheckKind.valueOf(raw)
    }

    private fun statusOf(raw: String) = when (raw.lowercase()) {
        "pending" -> CheckStatus.PENDING
        "cleared" -> CheckStatus.CLEARED
        "bounced" -> CheckStatus.BOUNCED
        else -> CheckStatus.valueOf(raw)
    }

    private fun profileOf(raw: String) = when (raw.uppercase()) {
        "STRICT" -> ReminderProfile.STRICT
        "LIGHT" -> ReminderProfile.LIGHT
        else -> ReminderProfile.STANDARD
    }

    private fun clockOf(s: JSONObject, textKey: String, minuteKey: String, fallback: Int): Int {
        if (s.has(textKey)) return parseClock(s.optString(textKey), fallback)
        return s.optInt(minuteKey, fallback)
    }

    private fun parseClock(value: String, fallback: Int): Int {
        val parts = value.split(":")
        if (parts.size != 2) return fallback
        val h = parts[0].toIntOrNull() ?: return fallback
        val m = parts[1].toIntOrNull() ?: return fallback
        return h * 60 + m
    }

    private fun clock(min: Int): String = "%02d:%02d".format(min / 60, min % 60)
}
