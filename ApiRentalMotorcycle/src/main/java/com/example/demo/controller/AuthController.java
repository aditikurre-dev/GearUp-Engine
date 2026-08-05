package com.example.demo.controller;

import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Random;
import java.util.HashMap;
import java.util.UUID;

import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5174", "http://localhost:5175", "http://localhost:5173"}, allowCredentials = "true")
public class AuthController {
	
	@Autowired
	private UserRepository userRepo;
	
	@Autowired
    private JavaMailSender mailSender;
	
	private final Map<String, String> phoneOtpStorage = new HashMap<>();
	private final Map<String, String> emailOtpStorage = new HashMap<>();
	
	@GetMapping("/logout")
	public ResponseEntity<?> logoutUser(HttpSession session) {
        session.invalidate();
        return ResponseEntity.ok("Logged out successfully");
    }

    @PostMapping("/login")
	public ResponseEntity<?> loginUser(@RequestBody User loginRequest, HttpSession session) {
    	if (loginRequest == null || loginRequest.getUsername() == null) {
            return ResponseEntity.badRequest().body("Error: Request body cannot be empty!");
        }
    	
    	User existingUser = userRepo.findByUsername(loginRequest.getUsername());
		if (existingUser != null && existingUser.getPassword().equals(loginRequest.getPassword())) {
            session.setAttribute("loggedInUser", existingUser);
            return ResponseEntity.ok(existingUser); // Returns JSON object of user session
        }
        
        return ResponseEntity.status(401).body("Invalid username or password");
    }

    
	@PostMapping("/register")
	public ResponseEntity<?> registerUser(@RequestBody User user) {
        if (user.getUsername() == null || user.getEmail() == null || user.getPassword() == null) {
            return ResponseEntity.badRequest().body("Error: Required fields cannot be empty!");
        }

        if (userRepo.findByUsername(user.getUsername()) != null) {
            return ResponseEntity.badRequest().body("Error: Username is already taken!");
        }

        // 🌟 Save user to database with email
        User savedUser = userRepo.save(user);
        
        System.out.println("========================================");
        System.out.println("REGISTERED EMAIL SAVED: " + savedUser.getEmail());
        System.out.println("========================================");

        return ResponseEntity.ok(savedUser); 
    }
	/*public ResponseEntity<?> registerUser(@RequestBody User user) {
        if (userRepo.findByUsername(user.getUsername()) != null) {
            return ResponseEntity.badRequest().body("Error: Username is already taken!");
        }
        User savedUser = userRepo.save(user);
        return ResponseEntity.ok(savedUser); // Returns JSON response of created user
    }*/

    @PostMapping("/send-otp")
    public ResponseEntity<?> sendOtp(@RequestBody Map<String, String> request) {
        String phone = request.get("phone");
        
        if (phone == null || phone.length() != 10) {
            return ResponseEntity.badRequest().body("Invalid phone number");
        }

        // 1. Generate 6-digit random OTP
        Random random = new Random();
        String otp = String.valueOf(random.nextInt(900000) + 100000);
        
        // 2. Save OTP temporarily
        phoneOtpStorage.put(phone, otp);
        
        // 3. Print to backend console for development testing
        System.out.println("========================================");
        System.out.println("Generated OTP for " + phone + ": " + otp);
        System.out.println("========================================");

        return ResponseEntity.ok("OTP sent successfully to console");
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@RequestBody Map<String, String> request) {
        String phone = request.get("phone");
        String enteredOtp = request.get("otp");

        String storedOtp = phoneOtpStorage.get(phone);

        if (storedOtp != null && storedOtp.equals(enteredOtp)) {
            phoneOtpStorage.remove(phone); // Clear after successful verification
            return ResponseEntity.ok("Phone verified successfully");
        } else {
            return ResponseEntity.badRequest().body("Invalid or expired OTP");
        }
    }
    
    @PostMapping("/send-email-otp")
    public ResponseEntity<?> sendEmailOtp(@RequestBody Map<String, String> request) {
        String email = request.get("email");

        if (email == null || email.trim().isEmpty() || !email.contains("@")) {
            return ResponseEntity.badRequest().body("Invalid email address");
        }

        Random random = new Random(); 
        String otp = String.valueOf(random.nextInt(900000) + 100000);
        emailOtpStorage.put(email, otp);
        
        System.out.println("========================================");
        System.out.println("Generated Email OTP for " + email + ": " + otp);
        System.out.println("========================================");

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(email);
            message.setSubject("Your Ride-It Email Verification OTP");
            message.setText("Hello,\n\nYour 6-digit verification code for Ride-It is: " + otp);
            
            mailSender.send(message);
            System.out.println("SUCCESS: Real email sent to " + email);
            return ResponseEntity.ok("Email OTP sent successfully to " + email);
            
        } catch (Exception e) {
        	System.err.println("ERROR SENDING EMAIL: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body("Failed to send email: " + e.getMessage());
        }
    }

    @PostMapping("/verify-email-otp")
    public ResponseEntity<?> verifyEmailOtp(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String enteredOtp = request.get("otp");
        String storedOtp = emailOtpStorage.get(email);

        if (storedOtp != null && storedOtp.equals(enteredOtp)) {
            emailOtpStorage.remove(email);
            return ResponseEntity.ok("Email verified successfully");
        } else {
            return ResponseEntity.badRequest().body("Invalid or expired email OTP");
        }
    }
    
    @PostMapping("/verify-email")
    public ResponseEntity<?> verifyEmailForReset(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String email = request.get("email");
        
        if (username == null || username.trim().isEmpty() || email == null || email.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Username and email cannot be empty");
        }

        String searchUsername = username.trim();
        String searchEmail = email.trim();
        
        // Find user matching both username and email uniquely
        User user = userRepo.findAll().stream()
            .filter(u -> u.getUsername() != null && u.getUsername().trim().equalsIgnoreCase(searchUsername) &&
                         u.getEmail() != null && u.getEmail().trim().equalsIgnoreCase(searchEmail))
            .findFirst()
            .orElse(null);

        if (user != null) {
            try {
                // Pass both username and email parameters in the reset link for secure tracking
                String resetLink = "http://localhost:5173/reset-password?username=" + searchUsername + "&email=" + searchEmail;

                SimpleMailMessage message = new SimpleMailMessage();
                message.setTo(searchEmail);
                message.setSubject("Password Reset Request - Ride-It");
                message.setText("Hello " + user.getUsername() + ",\n\n" +
                                "We received a request to reset your password for username: " + user.getUsername() + ".\n" +
                                "Click the link below to update your password:\n\n" + 
                                resetLink + "\n\n" +
                                "If you did not request this, please ignore this email.");

                mailSender.send(message);
                return ResponseEntity.ok("Reset-password link sent to your email.");
            } catch (Exception e) {
                return ResponseEntity.status(500).body("Failed to send email: " + e.getMessage());
            }
        }

        return ResponseEntity.status(404).body("No account found matching this username and email.");
    }

    // 🌟 Handle actual password update
    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String email = request.get("email");
        String newPassword = request.get("newPassword");

        if (newPassword == null || newPassword.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Password cannot be empty");
        }

        User user = null;

        // If both username and email are provided, find uniquely
        if (username != null && !username.trim().isEmpty() && email != null && !email.trim().isEmpty()) {
            user = userRepo.findAll().stream()
                .filter(u -> u.getUsername() != null && u.getUsername().trim().equalsIgnoreCase(username.trim()) &&
                             u.getEmail() != null && u.getEmail().trim().equalsIgnoreCase(email.trim()))
                .findFirst()
                .orElse(null);
        } else if (email != null && !email.trim().isEmpty()) {
            // Fallback if only email is passed
            user = userRepo.findByEmail(email.trim());
        }

        if (user != null) {
            user.setPassword(newPassword);
            userRepo.save(user);
            System.out.println("========================================");
            System.out.println("PASSWORD SUCCESSFULLY UPDATED FOR: " + user.getUsername());
            System.out.println("========================================");
            return ResponseEntity.ok("Password updated successfully.");
        }

        return ResponseEntity.status(404).body("User account not found.");
    }
}

