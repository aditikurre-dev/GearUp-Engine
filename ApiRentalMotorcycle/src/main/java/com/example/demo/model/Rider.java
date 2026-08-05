package com.example.demo.model;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "rider")
public class Rider {
	
	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
	
	private String name;
	private String email;
    private String phone;
    
    @OneToMany(mappedBy = "rider", cascade = CascadeType.ALL)
    @JsonManagedReference
    private List<Reservation> reservations;
    
    public Rider(){
    	
    }
    
    public int getId(){
    	return id;
    	}
    
    public void setId(int id){
    	this.id = id;
    	}
    
    public String getName(){
    	return name;
    	}
    
    public void setName(String name){
    	this.name = name;
    	}
    
    public String getPhone(){
    	return phone;
    	}
    
    public void setPhone(String phone){
    	this.phone = phone;
    	}

}

