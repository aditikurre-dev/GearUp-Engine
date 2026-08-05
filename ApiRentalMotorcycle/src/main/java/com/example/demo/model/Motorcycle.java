package com.example.demo.model;

import jakarta.persistence.*;

@Entity
@Table(name = "motorcycle")
public class Motorcycle {
	
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private int id;
	
	private String make;
	private String model;
	private double dailyRate;
	private int availableQuantity =5;
	private boolean available;
	
	public Motorcycle() {
		
	}
	
	public Motorcycle(String make, String model, double dailyRate, boolean available) {
		this.make = make;
		this.model = model;
		this.dailyRate = dailyRate;
		this.available = available;
	}
	
	public void updateAvailabilityStatus() {
        this.available = (this.availableQuantity > 0);
    }
	
	public int getId() {
		return id;
	}
	
	public void setId(int id) {
		this.id = id;
	}
	
	public String getMake() {
		return make;
	}
	
	public void setMake(String make) {
		this.make = make;
	}
	
	public String getModel() {
		return model;
	}
	
	public void setModel(String model) {
		this.model = model;
	}
	
	public double getDailyRate() {
		return dailyRate;
	}
	
	public void setDailyRate(double dailyRate) {
		this.dailyRate = dailyRate;
	}
	
	public boolean getAvailable() {
		return available;
	}
	
	public void setAvailable(boolean available) {
		this.available = available;
	}
	
	public int getAvailableQuantity() { 
		return availableQuantity; 
		}
    
    public void setAvailableQuantity(int availableQuantity) { 
        this.availableQuantity = availableQuantity; 
        updateAvailabilityStatus();
    }

}

