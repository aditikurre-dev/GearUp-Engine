package com.example.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.example.demo.model.User;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
	
	// Returns a single User object (matches your AuthController logic)
	User findByUsername(String username);
	
	// Used for secure login validation
	User findByUsernameAndPassword(String username, String password);
	
	User findByEmail(String email);

}
