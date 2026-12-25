package io.heckel.ntfy.ui

import android.app.Dialog
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.view.ViewGroup
import android.view.Window
import androidx.annotation.StyleRes
import androidx.appcompat.app.AppCompatActivity
import androidx.appcompat.app.AppCompatDelegate
import androidx.core.view.WindowInsetsControllerCompat
import com.google.android.material.color.MaterialColors
import io.heckel.ntfy.R
import io.heckel.ntfy.db.Repository
import io.heckel.ntfy.util.isDarkThemeOn
import io.heckel.ntfy.util.systemDarkThemeOn

data class BifrostSkin(
    val id: String,
    val name: String,
    val dark: Boolean,
    @StyleRes val styleRes: Int,
)

object BifrostTheme {
    const val SYSTEM = "system"

    val skins = listOf(
        BifrostSkin("midnight", "Midnight", true, R.style.AppTheme_Midnight),
        BifrostSkin("atelier", "Atelier", false, R.style.AppTheme_Atelier),
        BifrostSkin("foundry", "Foundry", true, R.style.AppTheme_Foundry),
        BifrostSkin("lagoon", "Lagoon", false, R.style.AppTheme_Lagoon),
        BifrostSkin("graphite", "Graphite", true, R.style.AppTheme_Graphite),
        BifrostSkin("linen", "Linen", false, R.style.AppTheme_Linen),
        BifrostSkin("dusk", "Dusk", true, R.style.AppTheme_Dusk),
        BifrostSkin("daylight", "Daylight", false, R.style.AppTheme_Daylight),
        BifrostSkin("meadow", "Meadow", false, R.style.AppTheme_Meadow),
        BifrostSkin("pop", "Pop", false, R.style.AppTheme_Pop),
        BifrostSkin("halloween", "Halloween", true, R.style.AppTheme_Halloween),
    )

    private val byId = skins.associateBy { it.id }

    fun resolvePreference(storedSkin: String?, legacyDarkMode: Int): String {
        if (storedSkin == SYSTEM || (storedSkin != null && byId.containsKey(storedSkin))) {
            return storedSkin
        }
        return when (legacyDarkMode) {
            AppCompatDelegate.MODE_NIGHT_NO -> "meadow"
            AppCompatDelegate.MODE_NIGHT_YES -> "midnight"
            else -> SYSTEM
        }
    }

    fun resolveSkin(preference: String, systemDark: Boolean): BifrostSkin {
        if (preference != SYSTEM && byId.containsKey(preference)) {
            return byId.getValue(preference)
        }
        return if (systemDark) byId.getValue("midnight") else byId.getValue("meadow")
    }

    fun effectivePreference(context: Context): String {
        val repository = Repository.getInstance(context)
        return resolvePreference(repository.getThemeSkin(), repository.getDarkMode())
    }

    fun skinFor(context: Context): BifrostSkin {
        val preference = effectivePreference(context)
        return resolveSkin(preference, context.systemDarkThemeOn())
    }

    fun applyTheme(activity: AppCompatActivity) {
        activity.setTheme(skinFor(activity).styleRes)
    }

    fun nightMode(context: Context): Int {
        val preference = effectivePreference(context)
        if (preference == SYSTEM) {
            return AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM
        }
        return if (skinFor(context).dark) {
            AppCompatDelegate.MODE_NIGHT_YES
        } else {
            AppCompatDelegate.MODE_NIGHT_NO
        }
    }

    fun applyDefaultNightMode(context: Context) {
        AppCompatDelegate.setDefaultNightMode(nightMode(context))
    }

    fun restartApp(context: Context) {
        val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName) ?: return
        val componentName = launchIntent.component ?: return
        context.startActivity(Intent.makeRestartActivityTask(componentName))
        Runtime.getRuntime().exit(0)
    }

    fun fullScreenDialog(context: Context): Dialog {
        val dialog = Dialog(context)
        dialog.requestWindowFeature(Window.FEATURE_NO_TITLE)
        dialog.window?.apply {
            setBackgroundDrawable(
                ColorDrawable(
                    MaterialColors.getColor(context, R.attr.detailActivityBackground, Color.BLACK),
                ),
            )
            setStatusBarColor(
                MaterialColors.getColor(context, R.attr.actionBarBackground, Color.BLACK),
            )
            setWindowAnimations(R.style.Animation_App_FullScreenDialog)
            setLayout(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
        }
        val window = dialog.window
        if (window != null) {
            WindowInsetsControllerCompat(window, window.decorView).isAppearanceLightStatusBars =
                !isDarkThemeOn(context)
        }
        return dialog
    }
}
