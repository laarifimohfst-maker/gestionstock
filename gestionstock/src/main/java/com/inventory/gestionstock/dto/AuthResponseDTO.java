
package com.inventory.gestionstock.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AuthResponseDTO {

    private String accessToken;

    private String tokenType;

    private long expiresIn;

    private String email;

    private String role;
}
