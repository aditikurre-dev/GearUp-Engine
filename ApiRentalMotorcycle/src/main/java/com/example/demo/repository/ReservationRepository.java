package com.example.demo.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.example.demo.model.Reservation;
//import com.example.demo.model.Rider;

//import jakarta.persistence.JoinColumn;
//import jakarta.persistence.ManyToOne;
@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Integer> {
    // This finds all active reservations for a specific motorcycle
    
	List<Reservation> findByReturnedFalse();
	List<Reservation> findByRiderId(Integer riderId);
	List<Reservation> findByRiderNameOrderByIdDesc(String name);
	List<Reservation> findByMotorcycleIdAndReturnedFalse(int motorcycleId);
   /* @ManyToOne
    @JoinColumn(name = "rider_id") // Ensure this matches your DB schema
    public Rider rider;*/
}

