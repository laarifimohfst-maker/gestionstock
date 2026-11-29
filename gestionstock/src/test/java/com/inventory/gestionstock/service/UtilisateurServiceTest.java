
package com.inventory.gestionstock.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.argThat;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.inventory.gestionstock.dto.UtilisateurRequestDTO;
import com.inventory.gestionstock.dto.UtilisateurResponseDTO;
import com.inventory.gestionstock.entity.Utilisateur;
import com.inventory.gestionstock.enums.RoleUtilisateur;
import com.inventory.gestionstock.exception.BusinessException;
import com.inventory.gestionstock.repository.UtilisateurRepository;

@ExtendWith(MockitoExtension.class)
class UtilisateurServiceTest {

    @Mock
    private UtilisateurRepository utilisateurRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UtilisateurService utilisateurService;

    // Test 1 : création réussie d'un gestionnaire
    @Test
    void creerGestionnaire_DonneesValides_RetourneUtilisateur() {

        UtilisateurRequestDTO dto = new UtilisateurRequestDTO();

        dto.setNom("Gestionnaire Test");
        dto.setEmail("gestionnaire@test.com");
        dto.setMotDePasse("Password123!");

        when(utilisateurRepository.existsByEmail(
                "gestionnaire@test.com"
        )).thenReturn(false);

        when(passwordEncoder.encode("Password123!"))
                .thenReturn("HASH_MOT_DE_PASSE");

        when(utilisateurRepository.save(any(Utilisateur.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        UtilisateurResponseDTO resultat =
                utilisateurService.creerGestionnaire(dto);

        assertNotNull(resultat);

        assertEquals("Gestionnaire Test", resultat.getNom());

        assertEquals(
                "gestionnaire@test.com",
                resultat.getEmail()
        );

        assertEquals(
                RoleUtilisateur.GESTIONNAIRE,
                resultat.getRole()
        );

        assertTrue(resultat.isActif());

        verify(passwordEncoder).encode("Password123!");

        verify(utilisateurRepository).save(
                any(Utilisateur.class)
        );
    }

    // Test 2 : refus d'un email déjà utilisé
    @Test
    void creerGestionnaire_EmailExistant_DeclencheException() {

        UtilisateurRequestDTO dto = new UtilisateurRequestDTO();

        dto.setNom("Gestionnaire Test");
        dto.setEmail("gestionnaire@test.com");
        dto.setMotDePasse("Password123!");

        when(utilisateurRepository.existsByEmail(
                "gestionnaire@test.com"
        )).thenReturn(true);

        assertThrows(
                BusinessException.class,
                () -> utilisateurService.creerGestionnaire(dto)
        );

        verify(utilisateurRepository, never())
                .save(any(Utilisateur.class));

        verify(passwordEncoder, never())
                .encode(anyString());
    }


@Test
void creerGestionnaire_MotDePasse_EnregistreHashEtNonTexteClair() {

    UtilisateurRequestDTO dto = new UtilisateurRequestDTO();

    dto.setNom("Gestionnaire Test");
    dto.setEmail("gestionnaire2@test.com");
    dto.setMotDePasse("Password123!");

    when(utilisateurRepository.existsByEmail(
            "gestionnaire2@test.com"
    )).thenReturn(false);

    when(passwordEncoder.encode("Password123!"))
            .thenReturn("HASH_MOT_DE_PASSE");

    when(utilisateurRepository.save(any(Utilisateur.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

    utilisateurService.creerGestionnaire(dto);

    verify(utilisateurRepository).save(argThat(utilisateur ->
            "HASH_MOT_DE_PASSE".equals(utilisateur.getMotDePasse())
            && !"Password123!".equals(utilisateur.getMotDePasse())
    ));
}

}
