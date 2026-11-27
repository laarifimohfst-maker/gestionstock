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
@Table (name = "categorie")
@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class Categorie {

    @Id 
    @GeneratedValue (strategy = GenerationType.IDENTITY)
    private Long id;

    @Column (nullable = false, unique = true, length = 60)
    private String nom;

    @Column (length = 500)
    private String description;

    @OneToMany(mappedBy = "categorie")
    private List<Produit> produits;
}
