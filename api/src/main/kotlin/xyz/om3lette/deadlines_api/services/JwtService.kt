package xyz.om3lette.deadlines_api.services

import org.springframework.security.authentication.CredentialsExpiredException
import org.springframework.security.core.userdetails.UserDetails
import org.springframework.security.oauth2.jwt.JwtClaimsSet
import org.springframework.security.oauth2.jwt.JwtDecoder
import org.springframework.security.oauth2.jwt.JwtEncoder
import org.springframework.security.oauth2.jwt.JwtEncoderParameters
import org.springframework.security.oauth2.jwt.JwtValidationException
import org.springframework.stereotype.Service
import xyz.om3lette.deadlines_api.configs.properties.JwtProperties
import java.time.Instant
import java.util.UUID

@Service
class JwtService(
    private val jwtEncoder: JwtEncoder,
    private val jwtDecoder: JwtDecoder,
    private val jwtProperties: JwtProperties
) {

    private fun generateToken(
        userDetails: UserDetails,
        expiration: Long,
        extraClaims: Map<String, Any>,
    ): Pair<String, String> {
        val jti: String = UUID.randomUUID().toString()
        return Pair(buildToken(userDetails, expiration, extraClaims + ("jti" to jti)), jti)
    }

    private fun buildToken(
        userDetails: UserDetails,
        expiration: Long,
        extraClaims: Map<String, Any>
    ): String {
        val now = Instant.now()
        val claims = JwtClaimsSet
            .builder()
            .subject(userDetails.username)
            .issuedAt(now)
            .claims { it.putAll(extraClaims) }
            .expiresAt(now.plusSeconds(expiration))
            .build()
        return jwtEncoder.encode(JwtEncoderParameters.from(claims)).tokenValue
    }

    fun generateAccessToken(userDetails: UserDetails): Pair<String, String> {
        return generateToken(userDetails, jwtProperties.accessExpiration, emptyMap())
    }

    fun generateRefreshToken(userDetails: UserDetails): Pair<String, String> {
        return generateToken(userDetails, jwtProperties.refreshExpiration, mapOf("refresh" to true))
    }

    fun extractAllClaims(token: String): Map<String, Any> {
        return try {
            jwtDecoder.decode(token).claims
        } catch (ex: JwtValidationException) {
            // JwtTimestampValidator reports expiry through its validation error description.
            if (ex.errors.any { it.description?.startsWith("Jwt expired at ") == true }) {
                throw CredentialsExpiredException("Token has expired.", ex)
            }
            throw ex
        }
    }

    fun <T> extractClaim(token: String, claimRetriever: (Map<String, Any>) -> T): T? {
        val claims: Map<String, Any> = extractAllClaims(token)
        return claimRetriever(claims)
    }

    fun extractExpiration(token: String): Instant? {
        return extractClaim(token) { it["exp"] as? Instant }
    }

}
