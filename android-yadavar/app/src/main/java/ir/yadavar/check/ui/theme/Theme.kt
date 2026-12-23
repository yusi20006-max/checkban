package ir.yadavar.check.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import ir.yadavar.check.R

/**
 * فونت پیش‌فرض وزیرمتن است (res/font/vazirmatn_*.ttf).
 * برای جایگزینی با دست‌خط، فایل را در res/font بگذارید و فقط AppFont را عوض کنید:
 * val AppFont = FontFamily(Font(R.font.my_handwriting))
 * مبالغ با fontFeatureSettings = "tnum" رقم‌ها را هم‌عرض می‌کنند.
 */
val AppFont = FontFamily(
    Font(R.font.vazirmatn_regular, FontWeight.Normal),
    Font(R.font.vazirmatn_medium, FontWeight.Medium),
    Font(R.font.vazirmatn_bold, FontWeight.Bold),
)

val Canvas = Color(0xFFF7F8FA)
val Card = Color(0xFFFFFFFF)
val Ink = Color(0xFF111827)
val Muted = Color(0xFF6B7280)
val Line = Color(0xFFE6E8EE)
val Pay = Color(0xFFC2410C)
val PaySoft = Color(0xFFFFF4EC)
val Rec = Color(0xFF047857)
val RecSoft = Color(0xFFECFDF5)
val Alert = Color(0xFFDC2626)
val AlertSoft = Color(0xFFFEF2F2)

fun TextStyle.tabular(): TextStyle = copy(fontFeatureSettings = "tnum")

private val scheme = lightColorScheme(
    primary = Ink,
    onPrimary = Color.White,
    background = Canvas,
    onBackground = Ink,
    surface = Card,
    onSurface = Ink,
    error = Alert,
    outline = Line,
)

private val type = Typography(
    headlineLarge = TextStyle(fontFamily = AppFont, fontWeight = FontWeight.Bold, fontSize = 28.sp),
    headlineMedium = TextStyle(fontFamily = AppFont, fontWeight = FontWeight.Bold, fontSize = 22.sp),
    titleLarge = TextStyle(fontFamily = AppFont, fontWeight = FontWeight.Bold, fontSize = 18.sp),
    titleMedium = TextStyle(fontFamily = AppFont, fontWeight = FontWeight.Medium, fontSize = 16.sp),
    bodyLarge = TextStyle(fontFamily = AppFont, fontWeight = FontWeight.Normal, fontSize = 16.sp),
    bodyMedium = TextStyle(fontFamily = AppFont, fontWeight = FontWeight.Normal, fontSize = 14.sp),
    labelLarge = TextStyle(fontFamily = AppFont, fontWeight = FontWeight.Medium, fontSize = 14.sp),
    labelMedium = TextStyle(fontFamily = AppFont, fontWeight = FontWeight.Medium, fontSize = 12.sp),
)

@Composable
fun YadavarTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = scheme, typography = type, content = content)
}
