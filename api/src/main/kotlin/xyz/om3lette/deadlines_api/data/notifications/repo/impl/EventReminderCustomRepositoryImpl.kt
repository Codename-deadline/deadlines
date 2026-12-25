package xyz.om3lette.deadlines_api.data.notifications.repo.impl

import jakarta.persistence.EntityManager
import jakarta.persistence.PersistenceContext
import org.springframework.stereotype.Repository
import org.springframework.transaction.annotation.Transactional
import xyz.om3lette.deadlines_api.data.notifications.repo.EventReminderCustomRepository

@Repository
class EventReminderCustomRepositoryImpl(
    @PersistenceContext private val em: EntityManager
) : EventReminderCustomRepository {

    @Transactional
    override fun findNotificationRecipientsAndInsertIntoOutbox(batchSize: Int) {
        val sql = """
            WITH due AS (
                SELECT en.id AS notification_id, en.type, en.event_id
                FROM event_notifications en
                WHERE en.send_at <= now() AND en.status = 'P'
                ORDER BY en.send_at, en.id
                LIMIT :batch_size
                FOR UPDATE OF en SKIP LOCKED
            ),
            inserted AS (
                INSERT INTO notification_outbox (
                    notification_id,
                    source,
                    messenger,
                    available_at,
                    status,
                    retries,
                    priority,
                    topic,
                    payload
                )
                SELECT
                    notification_id,
                    'EVT_EXPIRATION',
                    messenger,
                    now(),
                    'P',
                    0,
                    100,
                    'private.integration.notifications',
                    jsonb_build_object(
                        'type', 'EVENT_REMINDER',
                        'chatId', messenger_chat_id,
                        'timeZone', time_zone,
                        'timeRemaining', type,
                        'language', language,
                        'organization', jsonb_build_object(
                            'id', organization_id,
                            'title', organization_title
                        ),
                        'thread', jsonb_build_object(
                            'id', thread_id,
                            'title', thread_title
                        ),
                        'event', jsonb_build_object(
                            'id', r.event_id,
                            'title', event_title,
                            'due', due,
                            'kind', kind
                        )
                    )
                FROM due m
                JOIN event_notification_recipients r ON r.event_id = m.event_id
                WHERE r.is_completed = false
                RETURNING notification_id
            )
            UPDATE event_notifications en
            SET status = CASE
                WHEN EXISTS (
                    SELECT 1
                    FROM inserted i
                    WHERE i.notification_id = m.notification_id
                ) THEN 'I'
                ELSE 'S'
            END
            FROM due m
            WHERE en.id = m.notification_id
        """.trimIndent()

        em.createNativeQuery(sql)
            .setParameter("batch_size", batchSize)
            .executeUpdate()
    }

    @Transactional
    override fun finalizeProcessedNotifications(notificationIds: Collection<Long>) {
        if (notificationIds.isEmpty()) return

        val sql = """
            UPDATE event_notifications en
            SET status = CASE
                WHEN EXISTS (
                    SELECT 1
                    FROM notification_outbox no
                    WHERE no.notification_id = en.id AND no.status = 'F'
                ) THEN 'F'
                ELSE 'S'
            END
            WHERE en.id IN (:notification_ids)
                AND en.status = 'I'
                AND NOT EXISTS (
                    SELECT 1
                    FROM notification_outbox no
                    WHERE no.notification_id = en.id AND no.status IN ('P', 'I')
                )
        """.trimIndent()

        em.createNativeQuery(sql)
            .unwrap(org.hibernate.query.NativeQuery::class.java)
            .setParameterList("notification_ids", notificationIds)
            .executeUpdate()
    }
}
