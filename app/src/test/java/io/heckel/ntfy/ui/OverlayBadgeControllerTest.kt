package io.heckel.ntfy.ui

import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34], application = android.app.Application::class)
class OverlayBadgeControllerTest {
    @Test
    fun formatsBadgeCount() {
        assertEquals("0", OverlayBadgeController.formatCount(0))
        assertEquals("1", OverlayBadgeController.formatCount(1))
        assertEquals("99", OverlayBadgeController.formatCount(99))
        assertEquals("99+", OverlayBadgeController.formatCount(100))
    }
}
