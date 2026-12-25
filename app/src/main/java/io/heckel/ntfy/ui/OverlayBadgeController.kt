package io.heckel.ntfy.ui

import android.content.Context
import android.content.Intent
import android.graphics.PixelFormat
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.util.TypedValue
import android.view.Gravity
import android.view.LayoutInflater
import android.view.MotionEvent
import android.view.View
import android.view.ViewConfiguration
import android.view.ViewGroup
import android.view.WindowManager
import android.widget.ImageView
import android.widget.TextView
import androidx.core.app.TaskStackBuilder
import io.heckel.ntfy.R
import io.heckel.ntfy.db.Repository
import io.heckel.ntfy.util.Log
import io.heckel.ntfy.util.displayName
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlin.math.abs
import kotlin.math.roundToInt

private const val OVERLAY_TAG = "BifrostOverlayBadge"

fun openOverlayPermissionSettings(context: Context) {
    val packageUri = Uri.parse("package:${context.packageName}")
    val overlayIntent = Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, packageUri)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    try {
        context.startActivity(overlayIntent)
    } catch (e: Exception) {
        Log.w(OVERLAY_TAG, "Unable to open overlay permission settings", e)
        try {
            context.startActivity(
                Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, packageUri)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            )
        } catch (fallbackError: Exception) {
            Log.w(OVERLAY_TAG, "Unable to open application settings", fallbackError)
        }
    }
}

object OverlayBadgeController {
    private const val TAG = OVERLAY_TAG
    private val mainHandler = Handler(Looper.getMainLooper())
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    private var overlayView: View? = null
    private var countView: TextView? = null
    private var windowManager: WindowManager? = null
    private var layoutParams: WindowManager.LayoutParams? = null

    fun formatCount(count: Int): String = if (count > 99) "99+" else count.coerceAtLeast(0).toString()

    fun refresh(context: Context) {
        val appContext = context.applicationContext
        val repository = Repository.getInstance(appContext)
        if (!repository.getOverlayBadgeEnabled() || !Settings.canDrawOverlays(appContext)) {
            mainHandler.post { removeOverlay(appContext) }
            return
        }
        scope.launch {
            val count = try {
                repository.getUnreadNotificationCount()
            } catch (e: Exception) {
                Log.w(TAG, "Unable to read unread notification count", e)
                0
            }
            mainHandler.post { showOrUpdate(appContext, count) }
        }
    }

    fun hide(context: Context) {
        val appContext = context.applicationContext
        mainHandler.post { removeOverlay(appContext) }
    }

    private fun showOrUpdate(context: Context, count: Int) {
        val repository = Repository.getInstance(context)
        if (!repository.getOverlayBadgeEnabled() || !Settings.canDrawOverlays(context)) {
            removeOverlay(context)
            return
        }
        val view = overlayView ?: createOverlay(context) ?: return
        applySize(context, view)
        countView?.text = formatCount(count)
        countView?.visibility = if (count > 0) View.VISIBLE else View.GONE
        view.contentDescription = if (count > 0) {
            context.getString(R.string.overlay_badge_content_description_count, count)
        } else {
            context.getString(R.string.overlay_badge_content_description)
        }
        layoutParams?.let { params ->
            try {
                windowManager?.updateViewLayout(view, params)
            } catch (e: Exception) {
                Log.w(TAG, "Unable to update overlay badge layout", e)
            }
        }
    }

    private fun createOverlay(context: Context): View? {
        val manager = context.getSystemService(Context.WINDOW_SERVICE) as? WindowManager ?: return null
        val view = LayoutInflater.from(context).inflate(R.layout.view_overlay_badge, null)
        val countTextView = view.findViewById<TextView>(R.id.overlay_badge_count)
        val displayMetrics = context.resources.displayMetrics
        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = (displayMetrics.widthPixels - dp(context, 62)).coerceAtLeast(0)
            y = (displayMetrics.heightPixels * 0.35f).toInt()
        }
        val touchSlop = ViewConfiguration.get(context).scaledTouchSlop
        var initialX = 0
        var initialY = 0
        var initialTouchX = 0f
        var initialTouchY = 0f
        var dragging = false
        view.setOnTouchListener { _, event ->
            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    initialX = params.x
                    initialY = params.y
                    initialTouchX = event.rawX
                    initialTouchY = event.rawY
                    dragging = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = event.rawX - initialTouchX
                    val dy = event.rawY - initialTouchY
                    if (!dragging && (abs(dx) > touchSlop || abs(dy) > touchSlop)) {
                        dragging = true
                    }
                    if (dragging) {
                        val maxX = (displayMetrics.widthPixels - view.width).coerceAtLeast(0)
                        val maxY = (displayMetrics.heightPixels - view.height).coerceAtLeast(0)
                        params.x = (initialX + dx.toInt()).coerceIn(0, maxX)
                        params.y = (initialY + dy.toInt()).coerceIn(0, maxY)
                        try {
                            manager.updateViewLayout(view, params)
                        } catch (e: Exception) {
                            Log.w(TAG, "Unable to move overlay badge", e)
                        }
                    }
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (!dragging) {
                        openLatestNotification(context)
                    }
                    true
                }
                MotionEvent.ACTION_CANCEL -> true
                else -> false
            }
        }
        try {
            manager.addView(view, params)
        } catch (e: Exception) {
            Log.w(TAG, "Unable to add overlay badge", e)
            return null
        }
        overlayView = view
        countView = countTextView
        windowManager = manager
        layoutParams = params
        return view
    }

    private fun removeOverlay(context: Context) {
        val view = overlayView
        val manager = windowManager
        overlayView = null
        countView = null
        layoutParams = null
        windowManager = null
        if (view != null && manager != null) {
            try {
                manager.removeView(view)
            } catch (e: Exception) {
                Log.w(TAG, "Unable to remove overlay badge", e)
            }
        }
    }

    private fun openLatestNotification(context: Context) {
        val appContext = context.applicationContext
        scope.launch {
            val repository = Repository.getInstance(appContext)
            val appBaseUrl = appContext.getString(R.string.app_base_url)
            val latestUnread = repository.getLatestUnreadNotification()
            val subscription = latestUnread?.let { repository.getSubscription(it.subscriptionId) }
            val intent = if (subscription != null) {
                Intent(appContext, DetailActivity::class.java).apply {
                    putExtra(MainActivity.EXTRA_SUBSCRIPTION_ID, subscription.id)
                    putExtra(MainActivity.EXTRA_SUBSCRIPTION_BASE_URL, subscription.baseUrl)
                    putExtra(MainActivity.EXTRA_SUBSCRIPTION_TOPIC, subscription.topic)
                    putExtra(MainActivity.EXTRA_SUBSCRIPTION_DISPLAY_NAME, displayName(appBaseUrl, subscription))
                    putExtra(MainActivity.EXTRA_SUBSCRIPTION_INSTANT, subscription.instant)
                    putExtra(MainActivity.EXTRA_SUBSCRIPTION_MUTED_UNTIL, subscription.mutedUntil)
                }
            } else {
                Intent(appContext, MainActivity::class.java)
            }
            withContext(Dispatchers.Main) {
                TaskStackBuilder.create(appContext)
                    .addNextIntentWithParentStack(intent)
                    .startActivities()
            }
        }
    }

    private fun applySize(context: Context, view: View) {
        val sizeDp = Repository.getInstance(context).getOverlayBadgeSizeDp()
        val iconView = view.findViewById<ImageView>(R.id.overlay_badge_icon)
        val countTextView = view.findViewById<TextView>(R.id.overlay_badge_count)
        val iconSize = dp(context, sizeDp)
        val iconPadding = dp(context, maxOf(4, (sizeDp * 0.17f).roundToInt()))
        val countSize = dp(context, maxOf(18, (sizeDp * 0.6f).roundToInt()))
        iconView.layoutParams = iconView.layoutParams.apply {
            width = iconSize
            height = iconSize
        }
        iconView.setPadding(iconPadding, iconPadding, iconPadding, iconPadding)
        countTextView.layoutParams = countTextView.layoutParams.apply {
            width = ViewGroup.LayoutParams.WRAP_CONTENT
            height = countSize
        }
        countTextView.minWidth = countSize
        countTextView.minHeight = countSize
        countTextView.setTextSize(TypedValue.COMPLEX_UNIT_SP, (sizeDp * 0.34f).coerceIn(9f, 14f))
    }

    private fun dp(context: Context, value: Int): Int {
        return (value * context.resources.displayMetrics.density).toInt()
    }
}
