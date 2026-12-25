package io.heckel.ntfy.ui

import android.content.Context
import android.graphics.Color
import com.google.android.material.color.MaterialColors
import io.heckel.ntfy.R

class Colors {
    companion object {
        fun primary(context: Context): Int {
            return MaterialColors.getColor(context, R.attr.colorPrimary, Color.GREEN)
        }

        fun onPrimary(context: Context): Int {
            return MaterialColors.getColor(context, R.attr.colorOnPrimary, Color.GREEN)
        }

        fun notificationIcon(context: Context): Int {
            return MaterialColors.getColor(context, R.attr.colorPrimary, Color.GREEN)
        }

        fun linkColor(context: Context): Int {
            return MaterialColors.getColor(context, R.attr.colorPrimary, Color.GREEN)
        }

        fun itemSelectedBackground(context: Context): Int {
            return MaterialColors.getColor(context, R.attr.colorSecondaryContainer, Color.GRAY)
        }

        fun cardBackgroundColor(context: Context): Int {
            return MaterialColors.getColor(context, R.attr.colorSurfaceContainer, Color.GRAY)
        }

        fun cardSelectedBackgroundColor(context: Context): Int {
            return MaterialColors.getColor(context, R.attr.colorSurfaceContainerHighest, Color.GRAY)
        }

        fun detailActivityBackground(context: Context): Int {
            return MaterialColors.getColor(context, R.attr.detailActivityBackground, Color.BLACK)
        }

        fun statusBarNormal(context: Context, dynamicColors: Boolean, darkMode: Boolean): Int {
            val panel = MaterialColors.getColor(context, R.attr.actionBarBackground, Color.BLACK)
            return if (dynamicColors) {
                MaterialColors.getColor(context, R.attr.colorSurface, panel)
            } else {
                panel
            }
        }

        fun shouldUseLightStatusBar(dynamicColors: Boolean, darkMode: Boolean): Boolean {
            return !darkMode
        }

        fun toolbarTextColor(context: Context, dynamicColors: Boolean, darkMode: Boolean): Int {
            val fallback = MaterialColors.getColor(
                context,
                R.attr.actionBarForeground,
                if (darkMode) Color.WHITE else Color.BLACK,
            )
            return if (dynamicColors) {
                MaterialColors.getColor(context, R.attr.colorOnSurface, fallback)
            } else {
                fallback
            }
        }

        fun dangerText(context: Context): Int {
            return MaterialColors.getColor(context, R.attr.colorError, Color.RED)
        }

        fun swipeToRefreshColor(context: Context): Int {
            return MaterialColors.getColor(context, R.attr.colorPrimary, Color.GREEN)
        }
    }
}
