package xyz.om3lette.deadlines_api.configs

import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.oauth2.jose.jws.MacAlgorithm
import org.springframework.security.oauth2.jwt.JwtDecoder
import org.springframework.security.oauth2.jwt.JwtEncoder
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder
import xyz.om3lette.deadlines_api.configs.properties.JwtProperties
import java.util.Base64
import javax.crypto.SecretKey
import javax.crypto.spec.SecretKeySpec

@Configuration
class JwtConfig(
    jwtProperties: JwtProperties
) {
    private val secretKey: SecretKey = Base64.getDecoder().decode(jwtProperties.secret).let { secret ->
        require(secret.size >= 64) { "JWT secret must contain at least 512 bits for HS512" }
        SecretKeySpec(secret, "HmacSHA512")
    }

    @Bean
    fun jwtEncoder(): JwtEncoder =
        NimbusJwtEncoder.withSecretKey(secretKey)
            .algorithm(MacAlgorithm.HS512)
            .build()

    @Bean
    fun jwtDecoder(): JwtDecoder =
        NimbusJwtDecoder.withSecretKey(secretKey)
            .macAlgorithm(MacAlgorithm.HS512)
            .build()
}
