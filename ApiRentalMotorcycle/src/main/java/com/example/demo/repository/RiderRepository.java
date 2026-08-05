package com.example.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.example.demo.model.Rider;

@Repository
public interface RiderRepository extends JpaRepository<Rider, Integer> {
    
    Rider findByName(String name);

}