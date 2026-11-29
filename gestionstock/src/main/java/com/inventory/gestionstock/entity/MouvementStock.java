
package com.inventory.gestionstock.entity;

import java.time.LocalDateTime;

import com.inventory.gestionstock.enums.TypeMouvement;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "mouvements_stock")
@Getter
@Setter
@NoArgsConstructor
public class MouvementStock {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TypeMouvement type;

    @Column(nullable = false)
    private Integer quantite;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "stock_source_id")
    private Stock stockSource;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "stock_destination_id")
    private Stock stockDestination;

    @Column(length = 500)
    private String motif;

    // Quantités du stock source
    private Integer quantiteSourceAvant;

    private Integer quantiteSourceApres;

    // Quantités du stock destination
    private Integer quantiteDestinationAvant;

    private Integer quantiteDestinationApres;

    @Column(nullable = false, updatable = false)
    private LocalDateTime dateMouvement;

    @PrePersist
    public void definirDateMouvement() {
        this.dateMouvement = LocalDateTime.now();
    }
}
