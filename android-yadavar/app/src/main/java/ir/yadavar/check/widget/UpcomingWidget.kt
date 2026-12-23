package ir.yadavar.check.widget

import android.content.Context
import android.content.Intent
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Column
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import ir.yadavar.check.MainActivity
import ir.yadavar.check.data.AppDatabase
import ir.yadavar.check.domain.CheckKind
import ir.yadavar.check.domain.Jalali
import java.text.NumberFormat
import java.time.LocalDate
import java.util.Locale

class UpcomingWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val today = LocalDate.now()
        val rows = AppDatabase.get(context).checks().pendingBetween(today, today.plusDays(6))
        val pay = rows.filter { it.kind == CheckKind.PAYABLE }.sumOf { it.amount }
        val rec = rows.filter { it.kind == CheckKind.RECEIVABLE }.sumOf { it.amount }
        val fmt = NumberFormat.getNumberInstance(Locale("fa", "IR"))
        val ink = ColorProvider(Color(0xFF111827))
        val muted = ColorProvider(Color(0xFF6B7280))
        val openApp = actionStartActivity(Intent(context, MainActivity::class.java))
        provideContent {
            Column(
                modifier = GlanceModifier
                    .fillMaxSize()
                    .background(ColorProvider(Color(0xFFF7F8FA)))
                    .padding(12.dp)
                    .clickable(openApp),
            ) {
                Text("چک‌بان", style = TextStyle(color = ink, fontSize = 14.sp, fontWeight = FontWeight.Bold))
                Text(
                    "پرداختی ${fmt.format(pay)}  ·  دریافتی ${fmt.format(rec)}",
                    style = TextStyle(color = muted, fontSize = 12.sp),
                )
                Spacer(GlanceModifier.height(8.dp))
                if (rows.isEmpty()) {
                    Text("چکی نزدیک نیست", style = TextStyle(color = muted, fontSize = 12.sp))
                }
                rows.take(3).forEach { check ->
                    val tone = if (check.kind == CheckKind.PAYABLE) Color(0xFFC2410C) else Color(0xFF047857)
                    Text(
                        "${check.party} · ${Jalali.formatShort(check.dueDate)}",
                        style = TextStyle(color = ColorProvider(tone), fontSize = 13.sp),
                    )
                }
            }
        }
    }
}

class UpcomingReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = UpcomingWidget()
}
