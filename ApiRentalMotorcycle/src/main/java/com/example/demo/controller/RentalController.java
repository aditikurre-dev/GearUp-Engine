package com.example.demo.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpSession;
import java.util.*;

import com.example.demo.model.*;
import com.example.demo.repository.*;

@RestController
@RequestMapping("/api/rentals")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5174", "http://localhost:5175", "http://localhost:5173"}, allowCredentials = "true") 
public class RentalController {
    
    @Autowired
    private MotorcycleRepository bikeRepo;
    
    @Autowired
    private RiderRepository riderRepo;
    
    @Autowired
    private ReservationRepository resRepo;
    
    @Autowired
    private UserRepository userRepo;
    
    // 🌟 Using mutable HashMaps instead of Map.of() to allow .put() quantity updates without exceptions
    private static final List<Map<String, Object>> fleetList = new ArrayList<>();
    
    private static final List<Map<String, Object>> userBookingsList = new ArrayList<>();
    
    private static final List<Map<String, Object>> supportRequestsList = new ArrayList<>();
    
    static {
        Map<String, Object> b1 = new HashMap<>();
        b1.put("id", 1); b1.put("make", "Royal Enfield"); b1.put("model", "Hunter 350"); b1.put("dailyRate", 1200); b1.put("availableQuantity", 5);
        fleetList.add(b1);

        Map<String, Object> b2 = new HashMap<>();
        b2.put("id", 2); b2.put("make", "Royal Enfield"); b2.put("model", "Classic 350 Reborn"); b2.put("dailyRate", 1500); b2.put("availableQuantity", 5);
        fleetList.add(b2);

        Map<String, Object> b3 = new HashMap<>();
        b3.put("id", 3); b3.put("make", "Honda"); b3.put("model", "Activa 125"); b3.put("dailyRate", 600); b3.put("availableQuantity", 5);
        fleetList.add(b3);

        Map<String, Object> b4 = new HashMap<>();
        b4.put("id", 4); b4.put("make", "Royal Enfield"); b4.put("model", "Himalayan 450"); b4.put("dailyRate", 2500); b4.put("availableQuantity", 5);
        fleetList.add(b4);

        Map<String, Object> b5 = new HashMap<>();
        b5.put("id", 5); b5.put("make", "Hero"); b5.put("model", "Pleasure XTEC"); b5.put("dailyRate", 750); b5.put("availableQuantity", 5);
        fleetList.add(b5);
    }

    // 1. Get All Bikes for Fleet view
    @GetMapping("/fleet")
    public ResponseEntity<?> getFleet() {
        return ResponseEntity.ok(fleetList);
    }
    
    // 2. Process Booking & Update/Decrement Quantity Safely
    @PostMapping("/book")
    public ResponseEntity<?> processBooking(@RequestBody Map<String, Object> newBooking) {
        String username = (String) newBooking.get("username");
        String bikeName = (String) newBooking.get("bikeName");

        // 🌟 Ensure brand new bookings explicitly start with clean extension states, 
        // ignoring any stale static memory or previous matching entries if dates differ.
        for (Map<String, Object> booking : userBookingsList) {
            if (booking.get("username").equals(username) && 
                booking.get("bikeName").equals(bikeName) && 
                booking.get("pickupDate").equals(newBooking.get("pickupDate")) &&
                (!booking.containsKey("status") || !booking.get("status").equals("Completed"))) {
                
                // Update existing record with new details
                booking.put("dropoffDate", newBooking.get("dropoffDate"));
                booking.put("rentalDays", newBooking.get("rentalDays"));
                booking.put("totalAmount", newBooking.get("totalAmount"));
                
                double currentPaid = booking.containsKey("totalPaid") ? Number.class.cast(booking.get("totalPaid")).doubleValue() : Number.class.cast(booking.get("totalAmount")).doubleValue();
                double amountPaidNow = newBooking.containsKey("amountPaidNow") ? Number.class.cast(newBooking.get("amountPaidNow")).doubleValue() : 0.0;
                
                booking.put("totalPaid", currentPaid + amountPaidNow);
                booking.put("isExtended", true);
                booking.put("extensionStatus", "Completed");
                booking.put("extensionRequested", false);
                
                return ResponseEntity.ok("Booking updated successfully for " + username);
            }
        }

        // Decrement inventory only for brand-new bookings
        for (Map<String, Object> bike : fleetList) {
            String fullName = bike.get("make") + " " + bike.get("model");
            if (fullName.equalsIgnoreCase(bikeName) || bike.get("model").toString().equalsIgnoreCase(bikeName)) {
                int currentQty = (int) bike.get("availableQuantity");
                if (currentQty > 0) {
                    bike.put("availableQuantity", currentQty - 1);
                }
                break;
            }
        }
        
        // 🌟 Explicitly initialize fresh fields so stale rejections never carry over to new bookings
        newBooking.put("status", "Active");
        newBooking.put("extensionStatus", "None");
        newBooking.put("extensionRequested", false);
        if (!newBooking.containsKey("totalPaid")) {
            newBooking.put("totalPaid", newBooking.get("totalAmount"));
        }
        userBookingsList.add(0, newBooking);

        System.out.println("========================================");
        System.out.println("FRESH BOOKING SAVED FOR USER: " + username);
        System.out.println("========================================");

        return ResponseEntity.ok("Booking confirmed successfully for " + username);
     }
    
    // 3. Get User Trips / Profile Bookings
    @GetMapping("/trips")
    public ResponseEntity<?> getUserTrips(@RequestParam("username") String username) {
        List<Map<String, Object>> userTrips = new ArrayList<>();
        for (Map<String, Object> booking : userBookingsList) {
            if (username.equals(booking.get("username"))) {
                userTrips.add(booking);
            }
        }
        return ResponseEntity.ok(userTrips);
    }
    
    // 4. Return Bike Endpoint
    @PutMapping("/return/{resId}")
    public ResponseEntity<?> returnBike(@PathVariable int resId, HttpSession session) {
        User loggedInUser = (User) session.getAttribute("loggedInUser");
        if (loggedInUser == null) {
            return ResponseEntity.status(401).body("Unauthorized");
        }

        Reservation res = resRepo.findById(resId).orElse(null);
        if (res != null && !res.isReturned()) {
            Motorcycle bike = res.getMotorcycle();
            bike.setAvailableQuantity(bike.getAvailableQuantity() + 1);
            bike.setAvailable(true);
            
            bikeRepo.save(bike);
            res.setReturned(true);
            resRepo.save(res);
            
            return ResponseEntity.ok(res);
        }
        return ResponseEntity.badRequest().body("Invalid reservation or already returned");
    }
    
    @GetMapping("/admin/users")
    public ResponseEntity<?> getAllUsersForAdmin() {
        // Returns the list of registered riders/users
        return ResponseEntity.ok(userRepo.findAll());
    }
    
    @GetMapping("/admin/bookings")
    public ResponseEntity<?> getAllBookingsForAdmin() {
        return ResponseEntity.ok(userBookingsList);
    }
    
    // 🌟 Complete Booking & Restore Fleet Quantity Automatically
 // 🌟 Complete Booking & Safely Restore Fleet Quantity
    @PostMapping("/admin/complete-booking")
    public ResponseEntity<?> completeBooking(@RequestBody java.util.Map<String, Integer> request) {
        int index = request.get("index");
        if (index >= 0 && index < userBookingsList.size()) {
            Map<String, Object> booking = userBookingsList.get(index);
            
            // Only process if it hasn't already been completed
            if (!"Completed".equals(booking.get("status"))) {
                booking.put("status", "Completed");
                
                String bookedBikeName = (String) booking.get("bikeName");
                System.out.println("========================================");
                System.out.println("RESTORING QUANTITY FOR BIKE: " + bookedBikeName);
                System.out.println("========================================");
                
                // Increment available quantity back in fleetList
                for (Map<String, Object> bike : fleetList) {
                    String make = (String) bike.get("make");
                    String model = (String) bike.get("model");
                    String fullName = make + " " + model;
                    
                    // Match flexibly by full name or model name
                    if (bookedBikeName.equalsIgnoreCase(fullName) || 
                        bookedBikeName.toLowerCase().contains(model.toLowerCase())) {
                        
                        int currentQty = (int) bike.get("availableQuantity");
                        bike.put("availableQuantity", currentQty + 1);
                        System.out.println("Restored! New quantity for " + model + ": " + (currentQty + 1));
                        break;
                    }
                }
            }
            
            return ResponseEntity.ok("Booking marked as completed and fleet quantity restored.");
        }
        return ResponseEntity.status(400).body("Invalid booking index.");
    }
    
    @PostMapping("/request-extension")
    public ResponseEntity<?> requestExtension(@RequestBody java.util.Map<String, Object> request) {
        String username = (String) request.get("username");
        String bikeName = (String) request.get("bikeName");
        String newDropoff = (String) request.get("newDropoffDate");
        int extraDays = (int) request.get("additionalDays");
        int extraCharge = (int) request.get("extraCharge");

        for (java.util.Map<String, Object> booking : userBookingsList) {
            if (booking.get("username").equals(username) && booking.get("bikeName").equals(bikeName)) {
                booking.put("extensionRequested", true);
                booking.put("requestedDropoff", newDropoff);
                booking.put("requestedExtraDays", extraDays);
                booking.put("requestedExtraCharge", extraCharge);
                booking.put("extensionStatus", "Pending");
                return ResponseEntity.ok("Extension requested successfully.");
            }
        }
        return ResponseEntity.status(404).body("Booking not found.");
    }

    // 🌟 Admin accepts the extension request
    @PostMapping("/admin/accept-extension")
    public ResponseEntity<?> acceptExtension(@RequestBody java.util.Map<String, Integer> request) {
        int index = request.get("index");
        if (index >= 0 && index < userBookingsList.size()) {
            java.util.Map<String, Object> booking = userBookingsList.get(index);
            booking.put("extensionStatus", "Accepted");
            return ResponseEntity.ok("Extension accepted by admin.");
        }
        return ResponseEntity.status(400).body("Invalid booking index.");
    }
    
    @PostMapping("/admin/reject-extension")
    public ResponseEntity<?> rejectExtension(@RequestBody java.util.Map<String, Object> request) {
        int index = -1;
        if (request.containsKey("index")) {
            index = Number.class.cast(request.get("index")).intValue();
        }
        
        if (index >= 0 && index < userBookingsList.size()) {
            java.util.Map<String, Object> booking = userBookingsList.get(index);
            
            // 🌟 Force update status to Rejected and clear request flags
            booking.put("extensionRequested", false);
            booking.put("extensionStatus", "Rejected");
            booking.put("requestedExtraDays", 0);
            booking.put("requestedExtraCharge", 0);
            booking.put("requestedDropoff", null);
            
            return ResponseEntity.ok("Extension rejected successfully.");
        }
        return ResponseEntity.status(400).body("Invalid booking index.");
    }
    
    @PostMapping("/extend")
    public ResponseEntity<?> extendBooking(@RequestBody Map<String, Object> request) {
        String username = (String) request.get("username");
        String bikeName = (String) request.get("bikeName");
        
        if (username == null || bikeName == null) {
            return ResponseEntity.status(400).body("Username and bike name are required");
        }

        // Find the active booking in userBookingsList
        for (Map<String, Object> booking : userBookingsList) {
            if (booking.get("username").equals(username) && 
                booking.get("bikeName").equals(bikeName) && 
                (!booking.containsKey("status") || !booking.get("status").equals("Completed"))) {
                
                // Update dropoff date, duration, and new total amount
                booking.put("dropoffDate", request.get("dropoffDate"));
                booking.put("rentalDays", request.get("rentalDays"));
                booking.put("totalAmount", request.get("totalAmount"));
                
                // Calculate and update cumulative total paid (adding only the extra charge / amount paid now)
                double currentPaid = booking.containsKey("totalPaid") ? Number.class.cast(booking.get("totalPaid")).doubleValue() : Number.class.cast(booking.get("totalAmount")).doubleValue();
                double amountPaidNow = request.containsKey("amountPaidNow") ? Number.class.cast(request.get("amountPaidNow")).doubleValue() : 0.0;
                
                booking.put("totalPaid", currentPaid + amountPaidNow);
                booking.put("isExtended", true);
                booking.put("extensionStatus", "Completed");
                booking.put("extensionRequested", false);
                
                System.out.println("========================================");
                System.out.println("BOOKING EXTENDED SUCCESSFULLY FOR: " + username);
                System.out.println("Extra Charge Collected: ₹" + amountPaidNow);
                System.out.println("New Total Paid Balance: ₹" + booking.get("totalPaid"));
                System.out.println("========================================");
                
                return ResponseEntity.ok("Booking extended successfully for " + username);
            }
        }

        return ResponseEntity.status(404).body("Active booking not found for extension.");
    }
    
    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String newPassword = request.get("newPassword");

        User user = userRepo.findByEmail(email); // Adjust repository method according to your User model setup
        if (user != null) {
            user.setPassword(newPassword);
            userRepo.save(user);
            return ResponseEntity.ok("Password updated successfully.");
        }
        
        return ResponseEntity.status(404).body("Email address not found in the system.");
    }
    
    @PostMapping("/support/request")
    public ResponseEntity<?> submitSupportRequest(@RequestBody Map<String, Object> request) {
        request.put("timestamp", new Date());
        request.put("status", "Pending");
        supportRequestsList.add(0, request); // Add to the top of the list

        System.out.println("========================================");
        System.out.println("NEW SUPPORT REQUEST FROM: " + request.get("username"));
        System.out.println("Topic: " + request.get("topic") + " | Bike: " + request.get("bikeName"));
        System.out.println("========================================");

        return ResponseEntity.ok("Support request submitted successfully.");
    }

    // 2. Endpoint for admin dashboard to fetch all pending user requests
    @GetMapping("/admin/support-requests")
    public ResponseEntity<?> getAllSupportRequests() {
        return ResponseEntity.ok(supportRequestsList);
    }
    
    @GetMapping("/user/profile")
    public ResponseEntity<?> getUserProfile(@RequestParam("username") String username) {
        User user = userRepo.findByUsername(username);
        if (user != null) {
            return ResponseEntity.ok(user);
        }
        return ResponseEntity.status(404).body("User not found");
    }
    
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody User newUser) {
        // Check if user already exists
        if (userRepo.findByUsername(newUser.getUsername()) != null) {
            return ResponseEntity.status(400).body("User already exists.");
        }
        
        // Save user details to database (rental_users table)
        userRepo.save(newUser);
        return ResponseEntity.ok("Registration successful!");
    }
    
    @PutMapping("/user/update")
    public ResponseEntity<?> updateUserProfile(@RequestBody User updatedUser) {
        User existingUser = userRepo.findByUsername(updatedUser.getUsername());
        if (existingUser != null) {
            if (updatedUser.getEmail() != null) existingUser.setEmail(updatedUser.getEmail());
            if (updatedUser.getPhone() != null) existingUser.setPhone(updatedUser.getPhone());
            if (updatedUser.getDrivingLicense() != null) existingUser.setDrivingLicense(updatedUser.getDrivingLicense());
            // Add other fields if editable
            
            userRepo.save(existingUser);
            return ResponseEntity.ok("Profile updated successfully!");
        }
        return ResponseEntity.status(404).body("User not found.");
    }
}