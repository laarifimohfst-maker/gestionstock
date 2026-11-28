package com.inventory.gestionstock.entity;

import java.util.List;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity 
@Table (name = "fournisseur")
@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class Fournisseur {
    
    @Id 
    @GeneratedValue (strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nom;

    @Column (length = 150)
    private String email;

    @Column(length = 30)
    private String telephone;

    @Column(length = 150)
    private String adresse;

    @OneToMany (mappedBy = "fournisseur")
    private List<Produit> produits;

}
