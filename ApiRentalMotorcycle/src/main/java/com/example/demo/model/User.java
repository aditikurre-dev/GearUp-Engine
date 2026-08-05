package com.example.demo.model;

import jakarta.persistence.*;

@Entity
@Table(name = "rental_users")
public class User {
	
	@Id 
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	@Column(name = "username")
	private String username;
	
	@Column(name = "password")
	private String password;
	
	@Column(name = "email")
	private String email;
	
	@Column(name = "phone")
	private String phone;
	
	@Column(name = "aadhaar")
	private String aadhaar;
	
	@Column(name = "driving_license")
	private String drivingLicense;
	
	public User() {
		
	}

	public User(String username, String password, String email, String phone, String aadhaar, String drivingLicense) {
		this.username = username;
		this.password = password;
		this.email = email;
		this.phone = phone;
		this.aadhaar = aadhaar;
		this.drivingLicense = drivingLicense;
	}
	
	public Long getId() {
		return id;
	}
	
	public void setId(Long id) {
		this.id = id;
	}
	
	public String getUsername() {
		return username;
	}
	
	public void setUsername(String username) {
		this.username = username;
	}
	
	public String getPassword() {
		return password;
	}
	
	public void setPassword(String password) {
		this.password = password;
	}
	
	public String getEmail() {
		return email;
	}

	public void setEmail(String email) {
		this.email = email;
	}
	
	public String getPhone() { 
		return phone; 
	}
	public void setPhone(String phone) { 
		this.phone = phone; 
	}

	public String getAadhaar() { 
		return aadhaar; 
	}
	public void setAadhaar(String aadhaar) { 
		this.aadhaar = aadhaar; 
	}

	public String getDrivingLicense() { 
		return drivingLicense; 
	}
	public void setDrivingLicense(String drivingLicense) { 
		this.drivingLicense = drivingLicense; 
	}

}

