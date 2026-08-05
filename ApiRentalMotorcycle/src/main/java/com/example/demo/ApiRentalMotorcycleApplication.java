package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;

import com.example.demo.model.Motorcycle;
import com.example.demo.repository.MotorcycleRepository;

@SpringBootApplication
public class ApiRentalMotorcycleApplication {

	public static void main(String[] args) {
		SpringApplication.run(ApiRentalMotorcycleApplication.class, args);
	}
	
	@Bean
	public CommandLineRunner loadData(MotorcycleRepository repository) {
		return(args)->{
			if(repository.count() == 0) {
				repository.save(new Motorcycle("Royal Enfield", "Hunter 350", 1200, true));
				repository.save(new Motorcycle("Royal Enfield", "Classic 350 Reborn", 1500, true));
				repository.save(new Motorcycle("Honda", "Activa 125", 600, true));
				repository.save(new Motorcycle("Royal Enfield", "Himalayan 450", 2500, true));
				repository.save(new Motorcycle("Hero", "Pleasure XTEC", 750, true));
			}
		};

	}
}
