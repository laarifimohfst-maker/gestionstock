
package com.inventory.gestionstock.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.persistence.Version;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
    name = "stocks",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_stock_produit_entrepot",
            columnNames = {"produit_id", "entrepot_id"}
        )
    }
)
@Getter
@Setter
@NoArgsConstructor
public class Stock {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "produit_id", nullable = false)
    private Produit produit;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "entrepot_id", nullable = false)
    private Entrepot entrepot;

    @Column(nullable = false)
    private Integer quantiteDisponible = 0;

    @Column(nullable = false)
    private Integer seuilMinimal;

    private LocalDateTime dateMiseAJour;

    @Version
    private Long version;

    @PrePersist
    @PreUpdate
    public void mettreAJourDate() {
        this.dateMiseAJour = LocalDateTime.now();
    }
}
