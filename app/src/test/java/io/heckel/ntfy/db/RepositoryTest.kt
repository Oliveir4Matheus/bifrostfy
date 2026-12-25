package io.heckel.ntfy.db

import android.content.Context
import androidx.room.Room
import androidx.test.core.app.ApplicationProvider
import io.heckel.ntfy.msg.ApiService
import kotlinx.coroutines.runBlocking
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34], application = android.app.Application::class)
class RepositoryTest {
    private lateinit var database: Database
    private lateinit var repository: Repository

    @Before
    fun setUp() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        database = Room.inMemoryDatabaseBuilder(context, Database::class.java)
            .allowMainThreadQueries()
            .build()
        val sharedPrefs = context.getSharedPreferences("RepositoryTest", Context.MODE_PRIVATE)
        sharedPrefs.edit().clear().commit()
        repository = Repository(sharedPrefs, database)
    }

    @After
    fun tearDown() {
        database.close()
    }

    @Test
    fun addNotificationDoesNotMoveLastNotificationId() = runBlocking {
        // A push (FCM) stores message B, but message A may have been dropped before it. The next poll
        // uses lastNotificationId as "since", so a push must never move it, or A would be skipped.
        repository.addSubscription(newSubscription(id = 1, lastNotificationId = "a"))
        val added = repository.addNotification(newNotification(id = "b", subscriptionId = 1))
        assertTrue(added)
        assertEquals("a", repository.getSubscription(1)?.lastNotificationId)
    }

    @Test
    fun addNotificationDedupesById() = runBlocking {
        repository.addSubscription(newSubscription(id = 1, lastNotificationId = null))
        assertTrue(repository.addNotification(newNotification(id = "b", subscriptionId = 1)))
        assertFalse(repository.addNotification(newNotification(id = "b", subscriptionId = 1)))
    }

    @Test
    fun updateLastNotificationIdMovesCursor() = runBlocking {
        repository.addSubscription(newSubscription(id = 1, lastNotificationId = "a"))
        repository.updateLastNotificationId(1, "c")
        assertEquals("c", repository.getSubscription(1)?.lastNotificationId)
    }

    @Test
    fun unreadCountAndLatestNotificationTrackActiveNotifications() = runBlocking {
        repository.addSubscription(newSubscription(id = 1, lastNotificationId = null))
        assertTrue(repository.addNotification(newNotification(id = "read", subscriptionId = 1, timestamp = 1001, notificationId = 0)))
        assertTrue(repository.addNotification(newNotification(id = "unread-a", subscriptionId = 1, timestamp = 1002, notificationId = 11)))
        assertTrue(repository.addNotification(newNotification(id = "unread-b", subscriptionId = 1, timestamp = 1003, notificationId = 12)))
        assertEquals(2, repository.getUnreadNotificationCount())
        assertEquals("unread-b", repository.getLatestUnreadNotification()?.id)
        repository.markAllAsRead(1)
        assertEquals(0, repository.getUnreadNotificationCount())
        assertNull(repository.getLatestUnreadNotification())
    }

    @Test
    fun overlayBadgePreferenceDefaultsOnAndPersists() {
        assertTrue(repository.getOverlayBadgeEnabled())
        repository.setOverlayBadgeEnabled(false)
        assertFalse(repository.getOverlayBadgeEnabled())
        repository.setOverlayBadgeEnabled(true)
        assertTrue(repository.getOverlayBadgeEnabled())
    }

    @Test
    fun overlayBadgeSizeDefaultsAndPersists() {
        assertEquals(30, repository.getOverlayBadgeSizeDp())
        repository.setOverlayBadgeSizeDp(46)
        assertEquals(46, repository.getOverlayBadgeSizeDp())
        repository.setOverlayBadgeSizeDp(100)
        assertEquals(46, repository.getOverlayBadgeSizeDp())
        repository.setOverlayBadgeSizeDp(10)
        assertEquals(24, repository.getOverlayBadgeSizeDp())
    }

    companion object {
        fun newSubscription(id: Long, lastNotificationId: String?, baseUrl: String = "https://ntfy.sh", topic: String = "topic$id"): Subscription {
            return Subscription(
                id = id,
                baseUrl = baseUrl,
                topic = topic,
                instant = false,
                mutedUntil = 0,
                minPriority = Repository.MIN_PRIORITY_USE_GLOBAL,
                autoDelete = Repository.AUTO_DELETE_USE_GLOBAL,
                insistent = Repository.INSISTENT_MAX_PRIORITY_USE_GLOBAL,
                lastNotificationId = lastNotificationId,
                icon = null,
                upAppId = null,
                upConnectorToken = null,
                displayName = null,
                dedicatedChannels = false
            )
        }

        fun newNotification(id: String, subscriptionId: Long, timestamp: Long = 1000, notificationId: Int = 0, event: String = ApiService.EVENT_MESSAGE): Notification {
            return Notification(
                id = id,
                subscriptionId = subscriptionId,
                timestamp = timestamp,
                sequenceId = id,
                title = "",
                message = "message $id",
                contentType = "",
                encoding = "",
                notificationId = notificationId,
                priority = 3,
                tags = "",
                click = "",
                icon = null,
                actions = null,
                attachment = null,
                deleted = false,
                event = event
            )
        }
    }
}
