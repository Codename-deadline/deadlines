package xyz.om3lette.deadlines_api.data.scopes.event.repo

import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import xyz.om3lette.deadlines_api.data.scopes.event.dto.EventStatsDTO
import xyz.om3lette.deadlines_api.data.scopes.event.model.Event
import xyz.om3lette.deadlines_api.data.scopes.thread.model.Thread

interface EventRepository : JpaRepository<Event, Long> {

    @Query("SELECT e.id FROM Event e WHERE e.thread.organization.id = :orgId")
    fun findAllIdsByOrganizationId(@Param("orgId") organizationId: Long): List<Long>

    @Query("SELECT e.id FROM Event e WHERE e.thread.id = :threadId")
    fun findAllIdsByThreadId(@Param("threadId") threadId: Long): List<Long>

    fun findAllByThread(thread: Thread, pageable: Pageable): Page<Event>

    @Query("SELECT e FROM Event e WHERE e.thread.organization.id = :orgId")
    fun findAllByOrganizationId(orgId: Long, pageable: Pageable): Page<Event>

    @Query("""
        SELECT
            e.id as eventId,
            (SELECT COUNT(us) FROM UserScope us WHERE us.scopeId = e.id AND us.scopeType = 'EVT') as assignees,
            (SELECT COUNT(at.id) FROM Attachment at WHERE at.event = e) as attachments
        FROM Event e
        WHERE e.id IN :ids
    """)
    fun getEventStats(@Param("ids") eventIds: List<Long>): List<EventStatsDTO>

    @Query("""
        SELECT e
        FROM Event e
        WHERE EXISTS (
            SELECT 1
            FROM UserScope us
            WHERE us.scopeId = e.id
              AND us.scopeType = 'EVT'
              AND us.user.id = :userId
        )
    """)
    fun findAllByUser(userId: Long, pageable: Pageable): Page<Event>
}
