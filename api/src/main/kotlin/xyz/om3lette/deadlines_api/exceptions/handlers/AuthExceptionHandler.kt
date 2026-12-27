package xyz.om3lette.deadlines_api.exceptions.handlers

import jakarta.servlet.http.HttpServletResponse
import org.springframework.core.Ordered
import org.springframework.core.annotation.Order
import org.springframework.security.authentication.BadCredentialsException
import org.springframework.security.authentication.CredentialsExpiredException
import org.springframework.security.oauth2.jwt.JwtException
import org.springframework.web.bind.annotation.ControllerAdvice
import org.springframework.web.bind.annotation.ExceptionHandler


@Order(Ordered.LOWEST_PRECEDENCE - 1)
@ControllerAdvice
class AuthExceptionHandler {
    @ExceptionHandler(BadCredentialsException::class, JwtException::class)
    fun handleBadCredentialsException(error: Exception, response: HttpServletResponse) {
        response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Invalid or expired credentials.")
    }

    @ExceptionHandler(CredentialsExpiredException::class)
    fun handleExpiredJwt(ex: CredentialsExpiredException, response: HttpServletResponse) {
        response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Token has expired.")
    }
}
