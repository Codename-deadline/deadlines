package xyz.om3lette.deadlines_api.controllers.event

import io.swagger.v3.oas.annotations.Operation
import io.swagger.v3.oas.annotations.security.SecurityRequirement
import io.swagger.v3.oas.annotations.tags.Tag
import jakarta.validation.constraints.Max
import jakarta.validation.constraints.Min
import jakarta.validation.constraints.Positive
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController
import xyz.om3lette.deadlines_api.data.common.constraints.PaginationConstraints
import xyz.om3lette.deadlines_api.data.user.model.User
import xyz.om3lette.deadlines_api.services.EventService

@SecurityRequirement(name = "bearerAuth")
@RestController
@RequestMapping("/organizations/{organizationId}/events")
@Tag(name = "Events")
class OrganizationEventController(
    val eventService: EventService
) {
    @GetMapping
    @Operation(summary = "Get all events in organization")
    fun getOrganizationEvents(
        @AuthenticationPrincipal user: User?,
        @PathVariable @Positive organizationId: Long,
        @RequestParam("page") @Min(PaginationConstraints.PAGE_MIN) pageNumber: Int,
        @RequestParam("size")
        @Min(PaginationConstraints.PAGE_SIZE_MIN)
        @Max(PaginationConstraints.PAGE_SIZE_MAX)
        pageSize: Int
    ) = eventService.getEventsByOrganization(user, organizationId, pageNumber, pageSize)
}
