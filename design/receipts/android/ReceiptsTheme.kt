package com.receipts.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

object ReceiptsColors {
    val Crimson = Color(0xFFB81D2B)
    val CrimsonSoft = Color(0xFFFFEDEB)
    val Success = Color(0xFF15803D)
    val OnSuccess = Color(0xFFFFFFFF)
    val SuccessContainer = Color(0xFFDCFCE7)
    val OnSuccessContainer = Color(0xFF14532D)
    val Warning = Color(0xFFB45309)
    val WarningContainer = Color(0xFFFEF3C7)
    val OnWarningContainer = Color(0xFF78350F)

    val Primary = Color(0xFF930019)
    val OnPrimary = Color(0xFFFFFFFF)
    val PrimaryContainer = Color(0xFFB81D2B)
    val OnPrimaryContainer = Color(0xFFFFCCCA)
    val Secondary = Color(0xFF9D4140)
    val SecondaryContainer = Color(0xFFFFDAD8)
    val Tertiary = Color(0xFF004D63)
    val OnTertiary = Color(0xFFFFFFFF)
    val TertiaryContainer = Color(0xFFE0F4FF)
    val OnTertiaryContainer = Color(0xFF003546)

    val Error = Color(0xFFBA1A1A)
    val ErrorContainer = Color(0xFFFFDAD6)
    val OnErrorContainer = Color(0xFF93000A)

    val Background = Color(0xFFFFF8F7)
    val OnBackground = Color(0xFF271817)
    val Surface = Color(0xFFFFF8F7)
    val SurfaceContainerLowest = Color(0xFFFFFFFF)
    val SurfaceContainerLow = Color(0xFFFFF0EF)
    val SurfaceContainer = Color(0xFFFFE9E7)
    val SurfaceContainerHigh = Color(0xFFFEE2E0)
    val SurfaceVariant = Color(0xFFFFDAD8)
    val OnSurface = Color(0xFF271817)
    val OnSurfaceVariant = Color(0xFF5B403F)
    val Outline = Color(0xFF8F706E)
    val OutlineVariant = Color(0xFFE3BEBC)
}

private val ReceiptsLightColorScheme = lightColorScheme(
    primary = ReceiptsColors.Primary,
    onPrimary = ReceiptsColors.OnPrimary,
    primaryContainer = ReceiptsColors.PrimaryContainer,
    onPrimaryContainer = ReceiptsColors.OnPrimaryContainer,
    secondary = ReceiptsColors.Secondary,
    secondaryContainer = ReceiptsColors.SecondaryContainer,
    tertiary = ReceiptsColors.Tertiary,
    onTertiary = ReceiptsColors.OnTertiary,
    tertiaryContainer = ReceiptsColors.TertiaryContainer,
    onTertiaryContainer = ReceiptsColors.OnTertiaryContainer,
    error = ReceiptsColors.Error,
    errorContainer = ReceiptsColors.ErrorContainer,
    onErrorContainer = ReceiptsColors.OnErrorContainer,
    background = ReceiptsColors.Background,
    onBackground = ReceiptsColors.OnBackground,
    surface = ReceiptsColors.Surface,
    onSurface = ReceiptsColors.OnSurface,
    surfaceVariant = ReceiptsColors.SurfaceVariant,
    onSurfaceVariant = ReceiptsColors.OnSurfaceVariant,
    outline = ReceiptsColors.Outline,
    outlineVariant = ReceiptsColors.OutlineVariant
)

val DisplayFont = FontFamily.SansSerif
val BodyFont = FontFamily.SansSerif
val MonoFont = FontFamily.Monospace

val ReceiptsTypography = Typography(
    displayLarge = TextStyle(
        fontFamily = DisplayFont,
        fontWeight = FontWeight.Bold,
        fontSize = 28.sp,
        lineHeight = 34.sp,
        letterSpacing = (-0.4).sp
    ),
    headlineMedium = TextStyle(
        fontFamily = DisplayFont,
        fontWeight = FontWeight.SemiBold,
        fontSize = 20.sp,
        lineHeight = 26.sp,
        letterSpacing = (-0.1).sp
    ),
    titleLarge = TextStyle(
        fontFamily = DisplayFont,
        fontWeight = FontWeight.SemiBold,
        fontSize = 18.sp,
        lineHeight = 24.sp
    ),
    titleMedium = TextStyle(
        fontFamily = DisplayFont,
        fontWeight = FontWeight.SemiBold,
        fontSize = 15.sp,
        lineHeight = 20.sp
    ),
    bodyMedium = TextStyle(
        fontFamily = BodyFont,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp
    ),
    bodySmall = TextStyle(
        fontFamily = BodyFont,
        fontWeight = FontWeight.Normal,
        fontSize = 12.sp,
        lineHeight = 16.sp
    ),
    labelLarge = TextStyle(
        fontFamily = BodyFont,
        fontWeight = FontWeight.SemiBold,
        fontSize = 14.sp,
        lineHeight = 18.sp
    ),
    labelSmall = TextStyle(
        fontFamily = BodyFont,
        fontWeight = FontWeight.SemiBold,
        fontSize = 11.sp,
        lineHeight = 14.sp,
        letterSpacing = 0.3.sp
    )
)

val MonoMd = TextStyle(
    fontFamily = MonoFont,
    fontWeight = FontWeight.Bold,
    fontSize = 14.sp,
    lineHeight = 18.sp,
    letterSpacing = (-0.2).sp,
    fontFeatureSettings = "tnum"
)

val MonoSm = TextStyle(
    fontFamily = MonoFont,
    fontWeight = FontWeight.Normal,
    fontSize = 11.sp,
    lineHeight = 14.sp,
    fontFeatureSettings = "tnum"
)

@Composable
fun ReceiptsTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = ReceiptsLightColorScheme,
        typography = ReceiptsTypography,
        content = content
    )
}
