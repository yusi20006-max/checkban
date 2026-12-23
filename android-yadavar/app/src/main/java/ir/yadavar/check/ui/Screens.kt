package ir.yadavar.check.ui

import android.content.Intent
import android.os.Build
import android.provider.Settings
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.KeyboardArrowLeft
import androidx.compose.material.icons.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import ir.yadavar.check.data.CheckEntity
import ir.yadavar.check.domain.CheckKind
import ir.yadavar.check.domain.CheckStatus
import ir.yadavar.check.domain.Jalali
import ir.yadavar.check.domain.ReminderPlanner
import ir.yadavar.check.domain.ReminderProfile
import ir.yadavar.check.ui.theme.Alert
import ir.yadavar.check.ui.theme.AlertSoft
import ir.yadavar.check.ui.theme.Card
import ir.yadavar.check.ui.theme.Ink
import ir.yadavar.check.ui.theme.Line
import ir.yadavar.check.ui.theme.Muted
import ir.yadavar.check.ui.theme.Pay
import ir.yadavar.check.ui.theme.PaySoft
import ir.yadavar.check.ui.theme.Rec
import ir.yadavar.check.ui.theme.RecSoft
import ir.yadavar.check.ui.theme.tabular
import java.time.LocalDate
import java.time.temporal.ChronoUnit

@Composable
fun TodayScreen(vm: BoardViewModel, onOpen: (String) -> Unit, onSettings: () -> Unit) {
    val checks by vm.checks.collectAsStateWithLifecycle()
    val today = LocalDate.now()
    val pending = checks.filter { it.status == CheckStatus.PENDING }.sortedBy { it.dueDate }
    val pay = pending.filter { it.kind == CheckKind.PAYABLE && within(it, today) }
    val rec = pending.filter { it.kind == CheckKind.RECEIVABLE && within(it, today) }
    val nearest = pending.firstOrNull()
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp)) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Column {
                Text(Jalali.format(today, withWeekday = true), color = Muted, fontSize = 13.sp)
                Text("امروز", fontSize = 28.sp, fontWeight = FontWeight.Bold)
            }
            IconButton(onClick = onSettings) { Icon(Icons.Filled.Settings, contentDescription = "تنظیمات") }
        }
        Spacer(Modifier.height(12.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            SummaryCard("پرداختی ۷ روز", pay.sumOf { it.amount }, pay.size, Pay, PaySoft, Modifier.weight(1f))
            SummaryCard("دریافتی ۷ روز", rec.sumOf { it.amount }, rec.size, Rec, RecSoft, Modifier.weight(1f))
        }
        Spacer(Modifier.height(12.dp))
        if (nearest == null) {
            Panel { Text("چک در جریانی ندارید. با + یکی ثبت کنید.", color = Muted) }
        } else {
            val (label, urgent) = dueLabel(nearest.dueDate, today)
            Panel(border = if (urgent) Alert else Line) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("نزدیک‌ترین سررسید", color = Muted, fontSize = 12.sp)
                    Text(label, color = if (urgent) Alert else if (nearest.kind == CheckKind.PAYABLE) Pay else Rec, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
                Text(nearest.party, fontSize = 18.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(top = 8.dp).clickable { onOpen(nearest.id) })
                Text(faAmount(nearest.amount), fontSize = 28.sp, fontWeight = FontWeight.Bold, style = androidx.compose.material3.MaterialTheme.typography.headlineMedium.tabular(), modifier = Modifier.clickable { onOpen(nearest.id) })
                Text("تومان · ${kindLabel(nearest.kind)} · ${nearest.bank.ifBlank { "بدون بانک" }}", color = Muted, fontSize = 12.sp)
                Row(Modifier.padding(top = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(onClick = { vm.setStatus(nearest.id, CheckStatus.CLEARED) }, modifier = Modifier.weight(1f)) { Text("پاس شد") }
                    Button(onClick = { vm.snoozeNext(nearest.id) }, modifier = Modifier.weight(1f), colors = ButtonDefaults.buttonColors(containerColor = Ink)) { Text("یادآوری بعدی") }
                }
            }
        }
        Text("چک‌های پیش‌رو", fontWeight = FontWeight.Bold, modifier = Modifier.padding(top = 18.dp, bottom = 8.dp))
        Panel {
            if (pending.isEmpty()) Text("موردی در تایم‌لاین نیست.", color = Muted)
            pending.forEachIndexed { index, check ->
                if (index > 0) Spacer(Modifier.height(8.dp))
                CheckRow(check, today, onOpen)
            }
        }
        Spacer(Modifier.height(12.dp))
        Panel {
            Text("ویجت صفحهٔ اصلی", color = Muted, fontSize = 12.sp)
            Text("جمع ۷ روز و ۳ چک نزدیک", fontWeight = FontWeight.Bold, modifier = Modifier.padding(bottom = 8.dp))
            pending.take(3).forEach { Text("${it.party} · ${dueLabel(it.dueDate, today).first}", fontSize = 13.sp) }
            if (pending.isEmpty()) Text("چکی نزدیک نیست.", color = Muted)
        }
    }
}

@Composable
fun CalendarScreen(vm: BoardViewModel, onOpen: (String) -> Unit) {
    val checks by vm.checks.collectAsStateWithLifecycle()
    val today = LocalDate.now()
    val nowJ = Jalali.from(today)
    var jy by remember { mutableIntStateOf(nowJ.jy) }
    var jm by remember { mutableIntStateOf(nowJ.jm) }
    var selected by remember { mutableStateOf(today) }
    val days = Jalali.monthLength(jy, jm)
    val first = Jalali.toLocalDate(jy, jm, 1)
    val lead = (first.dayOfWeek.value + 1) % 7
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp)) {
        Text("تقویم", fontSize = 28.sp, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(12.dp))
        Panel {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = { if (jm == 1) { jm = 12; jy -= 1 } else jm -= 1 }) {
                    Icon(Icons.Filled.KeyboardArrowRight, contentDescription = "ماه قبل")
                }
                Text("${Jalali.months[jm - 1]} ${Jalali.fa(jy)}", modifier = Modifier.weight(1f), textAlign = TextAlign.Center, fontWeight = FontWeight.Bold)
                IconButton(onClick = { if (jm == 12) { jm = 1; jy += 1 } else jm += 1 }) {
                    Icon(Icons.Filled.KeyboardArrowLeft, contentDescription = "ماه بعد")
                }
            }
            Row(Modifier.fillMaxWidth()) {
                listOf("ش", "ی", "د", "س", "چ", "پ", "ج").forEach {
                    Text(it, modifier = Modifier.weight(1f), textAlign = TextAlign.Center, color = Muted, fontSize = 12.sp)
                }
            }
            val cells = List(lead) { null } + (1..days).toList()
            cells.chunked(7).forEach { week ->
                Row(Modifier.fillMaxWidth()) {
                    week.forEach { day ->
                        val date = day?.let { Jalali.toLocalDate(jy, jm, it) }
                        val dayChecks = checks.filter { it.dueDate == date }
                        Column(
                            Modifier.weight(1f).height(48.dp).clip(RoundedCornerShape(10.dp)).background(if (date == selected) Ink else Color.Transparent).clickable(enabled = date != null) { if (date != null) selected = date },
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center,
                        ) {
                            if (day != null) {
                                Text(Jalali.fa(day), color = if (date == selected) Color.White else Ink, fontSize = 13.sp, style = androidx.compose.material3.MaterialTheme.typography.bodyMedium.tabular())
                                Row {
                                    if (dayChecks.any { it.kind == CheckKind.PAYABLE && it.status != CheckStatus.BOUNCED }) Dot(Pay)
                                    if (dayChecks.any { it.kind == CheckKind.RECEIVABLE && it.status != CheckStatus.BOUNCED }) Dot(Rec)
                                    if (dayChecks.any { it.status == CheckStatus.BOUNCED }) Dot(Alert)
                                }
                            }
                        }
                    }
                    repeat(7 - week.size) { Spacer(Modifier.weight(1f)) }
                }
            }
        }
        Text(if (selected == today) "امروز" else Jalali.formatShort(selected), fontWeight = FontWeight.Bold, modifier = Modifier.padding(top = 16.dp, bottom = 8.dp))
        val dayList = checks.filter { it.dueDate == selected }
        Panel {
            if (dayList.isEmpty()) Text("چکی در این روز نیست.", color = Muted)
            dayList.forEach { CheckRow(it, today, onOpen) }
        }
    }
}

@Composable
fun ChecksScreen(vm: BoardViewModel, onOpen: (String) -> Unit) {
    val checks by vm.checks.collectAsStateWithLifecycle()
    var filter by remember { mutableStateOf("all") }
    var query by remember { mutableStateOf("") }
    val today = LocalDate.now()
    val q = query.trim()
    val list = checks.filter { match(it, filter) }.filter {
        q.isBlank() || it.party.contains(q, ignoreCase = true) || it.amount.toString().contains(q.filter { ch -> ch.isDigit() })
    }.sortedWith(compareBy<CheckEntity> { if (it.status == CheckStatus.PENDING) 0 else if (it.status == CheckStatus.BOUNCED) 1 else 2 }.thenBy { it.dueDate })
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp)) {
        Text("همه چک‌ها", fontSize = 28.sp, fontWeight = FontWeight.Bold)
        OutlinedTextField(value = query, onValueChange = { query = it }, modifier = Modifier.fillMaxWidth().padding(top = 12.dp), placeholder = { Text("طرف حساب یا مبلغ") }, singleLine = true)
        Row(Modifier.horizontalScroll(rememberScrollState()).padding(vertical = 10.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("all" to "همه", "payable" to "پرداختی", "receivable" to "دریافتی", "pending" to "در جریان", "bounced" to "برگشتی").forEach { (id, label) ->
                val on = filter == id
                Text(
                    label,
                    modifier = Modifier.clip(RoundedCornerShape(20.dp)).background(if (on) Ink else Card).clickable { filter = id }.padding(horizontal = 14.dp, vertical = 8.dp),
                    color = if (on) Color.White else Ink,
                )
            }
        }
        Panel {
            if (list.isEmpty()) Text("چکی با این فیلتر پیدا نشد.", color = Muted)
            list.forEach { CheckRow(it, today, onOpen) }
        }
    }
}

@Composable
fun DetailScreen(id: String, vm: BoardViewModel, onBack: () -> Unit, onSettings: () -> Unit) {
    val checks by vm.checks.collectAsStateWithLifecycle()
    val settings by vm.settings.collectAsStateWithLifecycle()
    val check = checks.find { it.id == id }
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp)) {
        TextButton(onClick = onBack) { Text("بازگشت") }
        if (check == null) {
            Text("این چک دیگر وجود ندارد.", color = Muted)
            return@Column
        }
        Text(check.party, fontSize = 24.sp, fontWeight = FontWeight.Bold)
        Text(faAmount(check.amount) + " تومان", fontSize = 28.sp, fontWeight = FontWeight.Bold, style = androidx.compose.material3.MaterialTheme.typography.headlineMedium.tabular())
        Text("${kindLabel(check.kind)} · ${statusLabel(check.status)}", color = if (check.kind == CheckKind.PAYABLE) Pay else Rec)
        Spacer(Modifier.height(12.dp))
        Info("سررسید", Jalali.format(check.dueDate, true))
        Info("بانک", check.bank.ifBlank { "—" })
        Info("شماره صیادی", check.sayadi.ifBlank { "—" })
        Info("پروفایل", "${profileLabel(check.profile)} · ${profileHint(check.profile)}")
        if (check.note.isNotBlank()) Text(check.note, modifier = Modifier.padding(top = 8.dp))
        Text("برنامهٔ هشدار", fontWeight = FontWeight.Bold, modifier = Modifier.padding(top = 16.dp, bottom = 6.dp))
        ReminderPlanner.offsets(check.kind, check.profile, check.amount, settings.threshold).forEach { offset ->
            val date = check.dueDate.minusDays(offset.toLong())
            Text(if (offset == 0) "روز سررسید · ${Jalali.formatShort(date)}" else "${Jalali.fa(offset)} روز قبل · ${Jalali.formatShort(date)}")
        }
        ReminderPlanner.sevenDaySkipped(check.kind, check.profile, check.amount, settings.threshold)?.let {
            Text(it, color = Muted, fontSize = 12.sp, modifier = Modifier.padding(top = 4.dp))
        }
        check.snoozeUntil?.let { Text("تا ${Jalali.formatShort(it)} به تعویق افتاده.", color = Pay, fontSize = 12.sp) }
        Row(Modifier.padding(top = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            CheckStatus.entries.forEach { status ->
                OutlinedButton(onClick = { vm.setStatus(check.id, status) }, modifier = Modifier.weight(1f), border = BorderStroke(1.dp, if (check.status == status) Ink else Line)) {
                    Text(statusLabel(status), fontSize = 11.sp)
                }
            }
        }
        if (check.status == CheckStatus.PENDING) {
            OutlinedButton(onClick = { vm.snoozeTomorrow(check.id) }, modifier = Modifier.fillMaxWidth().padding(top = 8.dp)) { Text("یادآوری فردا") }
        }
        TextButton(onClick = onSettings) { Text("یادآوری و بکاپ") }
        TextButton(onClick = { vm.delete(check.id); onBack() }) { Text("حذف چک", color = Alert) }
    }
}

@Composable
fun SettingsScreen(vm: BoardViewModel, onBack: () -> Unit) {
    val settings by vm.settings.collectAsStateWithLifecycle()
    val context = androidx.compose.ui.platform.LocalContext.current
    var threshold by remember(settings.threshold) { mutableStateOf(settings.threshold.toString()) }
    val exportJson = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("application/json")) { uri -> if (uri != null) vm.exportJson(uri) }
    val exportCsv = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("text/csv")) { uri -> if (uri != null) vm.exportCsv(uri) }
    val importJson = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri -> if (uri != null) vm.importJson(uri) }
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp)) {
        TextButton(onClick = onBack) { Text("بازگشت") }
        Text("یادآوری و بکاپ", fontSize = 24.sp, fontWeight = FontWeight.Bold)
        Text("پرداختی طبق پروفایل از ۷ روز قبل. دریافتی حداکثر از ۳ روز قبل. هشدار ۷ روز زیر آستانه خاموش می‌شود.", color = Muted, modifier = Modifier.padding(vertical = 8.dp))
        ReminderProfile.entries.forEach {
            Text("${profileLabel(it)} — ${profileHint(it)}", modifier = Modifier.padding(vertical = 2.dp))
        }
        OutlinedTextField(
            value = threshold,
            onValueChange = { threshold = it.filter { ch -> ch.isDigit() } },
            label = { Text("آستانه تومان") },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
            modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
        )
        Text("ساعت یادآوری ${clockLabel(settings.remindMin)} · سکوت ${clockLabel(settings.quietStartMin)} تا ${clockLabel(settings.quietEndMin)}", color = Muted, modifier = Modifier.padding(vertical = 8.dp))
        Button(onClick = {
            vm.saveSettings(settings.copy(threshold = threshold.toLongOrNull() ?: settings.threshold))
        }, colors = ButtonDefaults.buttonColors(containerColor = Ink)) { Text("ذخیرهٔ آستانه") }
        Spacer(Modifier.height(8.dp))
        OutlinedButton(onClick = { exportJson.launch("checkban-backup.json") }, modifier = Modifier.fillMaxWidth()) { Text("خروجی JSON") }
        OutlinedButton(onClick = { exportCsv.launch("checkban-checks.csv") }, modifier = Modifier.fillMaxWidth().padding(top = 8.dp)) { Text("خروجی CSV") }
        OutlinedButton(onClick = { importJson.launch(arrayOf("application/json")) }, modifier = Modifier.fillMaxWidth().padding(top = 8.dp)) { Text("ورود بکاپ JSON") }
        TextButton(onClick = { vm.resetSample() }) { Text("بازگشت به داده‌های نمونه") }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            TextButton(onClick = { context.startActivity(Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM)) }) {
                Text("اجازهٔ هشدار دقیق (AlarmManager)")
            }
        }
    }
}

@Composable
fun QuickAddSheet(
    onSave: (CheckKind, Long, LocalDate, String, String, String, String, ReminderProfile) -> Unit,
) {
    val today = LocalDate.now().plusDays(3)
    val j = Jalali.from(today)
    var kind by remember { mutableStateOf(CheckKind.PAYABLE) }
    var amount by remember { mutableStateOf("") }
    var party by remember { mutableStateOf("") }
    var sayadi by remember { mutableStateOf("") }
    var bank by remember { mutableStateOf("") }
    var note by remember { mutableStateOf("") }
    var profile by remember { mutableStateOf(ReminderProfile.STANDARD) }
    var jy by remember { mutableIntStateOf(j.jy) }
    var jm by remember { mutableIntStateOf(j.jm) }
    var jd by remember { mutableIntStateOf(j.jd) }
    var more by remember { mutableStateOf(false) }
    val safeDay = jd.coerceAtMost(Jalali.monthLength(jy, jm))
    Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(horizontal = 16.dp, vertical = 8.dp)) {
        Text("ثبت سریع", fontWeight = FontWeight.Bold, fontSize = 18.sp)
        Row(Modifier.padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            CheckKind.entries.forEach { item ->
                val on = kind == item
                Text(
                    kindLabel(item),
                    modifier = Modifier.weight(1f).clip(RoundedCornerShape(16.dp)).background(if (!on) Card else if (item == CheckKind.PAYABLE) PaySoft else RecSoft).clickable { kind = item }.padding(vertical = 12.dp),
                    textAlign = TextAlign.Center,
                    color = if (!on) Ink else if (item == CheckKind.PAYABLE) Pay else Rec,
                    fontWeight = FontWeight.Bold,
                )
            }
        }
        OutlinedTextField(amount, { amount = it.filter { ch -> ch.isDigit() } }, label = { Text("مبلغ (تومان)") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), modifier = Modifier.fillMaxWidth().padding(top = 8.dp))
        Row(Modifier.padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Stepper("سال", Jalali.fa(jy), { jy -= 1 }, { jy += 1 }, Modifier.weight(1f))
            Stepper("ماه", Jalali.months[jm - 1], { if (jm == 1) { jm = 12; jy -= 1 } else jm -= 1 }, { if (jm == 12) { jm = 1; jy += 1 } else jm += 1 }, Modifier.weight(1f))
            Stepper("روز", Jalali.fa(safeDay), { if (jd > 1) jd -= 1 }, { if (jd < Jalali.monthLength(jy, jm)) jd += 1 }, Modifier.weight(1f))
        }
        OutlinedTextField(party, { party = it }, label = { Text("طرف حساب") }, modifier = Modifier.fillMaxWidth().padding(top = 8.dp))
        TextButton(onClick = { more = !more }) { Text(if (more) "بستن جزئیات بیشتر" else "جزئیات بیشتر") }
        if (more) {
            OutlinedTextField(sayadi, { sayadi = it.filter { ch -> ch.isDigit() } }, label = { Text("شماره صیادی") }, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(bank, { bank = it }, label = { Text("بانک") }, modifier = Modifier.fillMaxWidth().padding(top = 8.dp))
            OutlinedTextField(note, { note = it }, label = { Text("یادداشت") }, modifier = Modifier.fillMaxWidth().padding(top = 8.dp))
            ReminderProfile.entries.forEach { item ->
                Text(
                    "${profileLabel(item)} · ${profileHint(item)}",
                    modifier = Modifier.fillMaxWidth().padding(top = 6.dp).clip(RoundedCornerShape(12.dp)).background(if (profile == item) PaySoft else Card).clickable { profile = item }.padding(10.dp),
                    fontSize = 13.sp,
                )
            }
        }
        Button(
            onClick = { onSave(kind, amount.toLongOrNull() ?: 0L, Jalali.toLocalDate(jy, jm, safeDay), party, sayadi, bank, note, profile) },
            modifier = Modifier.fillMaxWidth().padding(top = 12.dp, bottom = 24.dp),
            colors = ButtonDefaults.buttonColors(containerColor = Ink),
        ) { Text("ثبت چک") }
    }
}

@Composable
private fun SummaryCard(title: String, amount: Long, count: Int, tone: Color, soft: Color, modifier: Modifier) {
    Column(modifier.clip(RoundedCornerShape(20.dp)).background(Card).padding(12.dp)) {
        Box(Modifier.size(width = 28.dp, height = 4.dp).clip(RoundedCornerShape(4.dp)).background(tone))
        Text(title, color = Muted, fontSize = 12.sp, modifier = Modifier.padding(top = 8.dp))
        Text(faAmount(amount), fontWeight = FontWeight.Bold, fontSize = 16.sp, style = androidx.compose.material3.MaterialTheme.typography.titleMedium.tabular())
        Text("${Jalali.fa(count)} فقره", color = tone, fontSize = 12.sp, modifier = Modifier.padding(top = 4.dp).clip(RoundedCornerShape(8.dp)).background(soft).padding(horizontal = 6.dp, vertical = 2.dp))
    }
}

@Composable
private fun Panel(border: Color = Line, content: @Composable () -> Unit) {
    Column(
        Modifier
            .fillMaxWidth()
            .border(1.dp, border, RoundedCornerShape(20.dp))
            .clip(RoundedCornerShape(20.dp))
            .background(Card)
            .padding(12.dp),
    ) { content() }
}

@Composable
private fun CheckRow(check: CheckEntity, today: LocalDate, onOpen: (String) -> Unit) {
    val (label, urgent) = dueLabel(check.dueDate, today)
    Row(Modifier.fillMaxWidth().clickable { onOpen(check.id) }.padding(vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.width(4.dp).height(36.dp).clip(RoundedCornerShape(4.dp)).background(if (check.status == CheckStatus.BOUNCED) Alert else if (check.kind == CheckKind.PAYABLE) Pay else Rec))
        Column(Modifier.weight(1f).padding(start = 8.dp)) {
            Text(check.party, fontWeight = FontWeight.Bold)
            Text(if (check.status == CheckStatus.PENDING) label else statusLabel(check.status), color = if (urgent && check.status == CheckStatus.PENDING) Alert else Muted, fontSize = 12.sp)
        }
        Text(faAmount(check.amount), fontWeight = FontWeight.Bold, style = androidx.compose.material3.MaterialTheme.typography.bodyLarge.tabular())
    }
}

@Composable
private fun Dot(color: Color) {
    Box(Modifier.padding(horizontal = 1.dp).size(5.dp).clip(RoundedCornerShape(4.dp)).background(color))
}

@Composable
private fun Info(k: String, v: String) {
    Row(Modifier.fillMaxWidth().padding(vertical = 4.dp), horizontalArrangement = Arrangement.SpaceBetween) {
        Text(k, color = Muted)
        Text(v, fontWeight = FontWeight.Medium)
    }
}

@Composable
private fun Stepper(label: String, value: String, minus: () -> Unit, plus: () -> Unit, modifier: Modifier) {
    Column(modifier, horizontalAlignment = Alignment.CenterHorizontally) {
        Text(label, color = Muted, fontSize = 11.sp)
        Row(verticalAlignment = Alignment.CenterVertically) {
            TextButton(onClick = minus) { Text("−") }
            Text(value, fontWeight = FontWeight.Bold)
            TextButton(onClick = plus) { Text("+") }
        }
    }
}

private fun within(check: CheckEntity, today: LocalDate): Boolean {
    val d = ChronoUnit.DAYS.between(today, check.dueDate)
    return d in 0..6
}

private fun match(check: CheckEntity, filter: String) = when (filter) {
    "payable" -> check.kind == CheckKind.PAYABLE
    "receivable" -> check.kind == CheckKind.RECEIVABLE
    "pending" -> check.status == CheckStatus.PENDING
    "bounced" -> check.status == CheckStatus.BOUNCED
    else -> true
}
