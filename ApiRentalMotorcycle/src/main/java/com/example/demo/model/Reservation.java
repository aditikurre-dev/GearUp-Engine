package com.example.demo.model;

import java.time.temporal.ChronoUnit;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;

@Entity
@Table(name = "reservation")
public class Reservation {
	
	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
	
	@DateTimeFormat(pattern = "yyyy-MM-dd")
	private LocalDate pickUpDate;
	
	@DateTimeFormat(pattern = "yyyy-MM-dd")
	private LocalDate dropOffDate;
	
	private Integer extendedDays = 0;
	//private int rentalDays;
	private double originalCost;
	private double extensionCost;
    private double totalCost;
    private boolean returned = false;
    
    @ManyToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "rider_id")
    @JsonBackReference
    private Rider rider;
    
    @ManyToOne
    @JoinColumn(name = "motorcycle_id")
    private Motorcycle motorcycle;
    
    public Reservation(){
    	
    }
    
    public void calculateTotalCost() {
    	
    	this.totalCost = this.originalCost + this.extensionCost;
    	
    	if(pickUpDate != null && dropOffDate != null && motorcycle != null) {
    		
    		long initialDays = ChronoUnit.DAYS.between(pickUpDate, dropOffDate);
    				if(initialDays <= 0) {
    					initialDays = 1;
    				}
    		long totalDays = initialDays + extendedDays;
    		this.totalCost = totalDays * motorcycle.getDailyRate();
    	}
    }
    
    public int getId() {
    	return id;
    	}
    
    public void setId(int id){
    	this.id = id;
    	}
    
    /*public int getRentalDays(){
    	return rentalDays;
    	*/
    
    /*public void setRentalDays(int rentalDays){
    	this.rentalDays = rentalDays;
    	}*/
    
    public LocalDate getPickUpDate() {
    	return pickUpDate;
    }
    
    public void setPickUpDate(LocalDate pickUpDate) {
    	this.pickUpDate = pickUpDate;
    }
    
    public LocalDate getDropOffDate() {
    	return dropOffDate;
    }
    
    public void setDropOffDate(LocalDate dropOffDate) {
    	this.dropOffDate = dropOffDate;
    }
    
    public Integer getExtendedDays() {
    	return extendedDays;
    }
    
    public void setExtendedDays(Integer extendedDays) {
    	this.extendedDays = extendedDays;
    }
    
    public double getOriginalCost() { return originalCost; }
    public void setOriginalCost(double originalCost) { this.originalCost = originalCost; }

    public double getExtensionCost() { return extensionCost; }
    public void setExtensionCost(double extensionCost) { this.extensionCost = extensionCost; }
    
    public double getTotalCost(){
    	return totalCost;
    	}
    
    public void setTotalCost(double totalCost){
    	this.totalCost = totalCost;
    	}
    
    public boolean isReturned() {
    	return returned;
    }
    
    public void setReturned(boolean returned) {
    	this.returned = returned;
    }
    
    public Rider getRider(){
    	return rider;
    	}
    
    public void setRider(Rider rider){
    	this.rider = rider;
    	}
    
    public Motorcycle getMotorcycle(){
    	return motorcycle;
    	}
    
    public void setMotorcycle(Motorcycle motorcycle){
    	this.motorcycle = motorcycle;
    	}

}
