package io.heckel.ntfy.ui

import androidx.appcompat.app.AppCompatDelegate
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class BifrostThemeTest {
    @Test
    fun legacyDarkModePreferenceMapsToMobiusBotSkins() {
        assertEquals("meadow", BifrostTheme.resolvePreference(null, AppCompatDelegate.MODE_NIGHT_NO))
        assertEquals("midnight", BifrostTheme.resolvePreference(null, AppCompatDelegate.MODE_NIGHT_YES))
        assertEquals(BifrostTheme.SYSTEM, BifrostTheme.resolvePreference(null, AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM))
    }

    @Test
    fun explicitSkinOverridesLegacyDarkMode() {
        assertEquals("pop", BifrostTheme.resolvePreference("pop", AppCompatDelegate.MODE_NIGHT_YES))
        assertEquals(BifrostTheme.SYSTEM, BifrostTheme.resolvePreference(BifrostTheme.SYSTEM, AppCompatDelegate.MODE_NIGHT_YES))
    }

    @Test
    fun systemSkinFollowsTheSystemMode() {
        assertEquals("meadow", BifrostTheme.resolveSkin(BifrostTheme.SYSTEM, false).id)
        assertEquals("midnight", BifrostTheme.resolveSkin(BifrostTheme.SYSTEM, true).id)
        assertFalse(BifrostTheme.resolveSkin("pop", true).dark)
        assertTrue(BifrostTheme.resolveSkin("foundry", false).dark)
    }

    @Test
    fun everyRegisteredSkinHasADistinctStyle() {
        assertEquals(11, BifrostTheme.skins.size)
        assertEquals(11, BifrostTheme.skins.map { it.id }.distinct().size)
        assertEquals(11, BifrostTheme.skins.map { it.styleRes }.distinct().size)
    }
}
