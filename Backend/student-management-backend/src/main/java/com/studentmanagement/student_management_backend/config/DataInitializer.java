package com.studentmanagement.student_management_backend.config;


import com.studentmanagement.student_management_backend.entity.SportActivity;
import com.studentmanagement.student_management_backend.entity.Student;
import com.studentmanagement.student_management_backend.entity.User;
import com.studentmanagement.student_management_backend.repository.SportActivityRepository;
import com.studentmanagement.student_management_backend.repository.StudentRepository;
import com.studentmanagement.student_management_backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private SportActivityRepository sportActivityRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Create default admin user
        if (!userRepository.existsByUsername("admin")) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setEmail("admin@example.com");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setFirstName("Admin");
            admin.setLastName("User");
            admin.setRole(User.Role.ADMIN);
            userRepository.save(admin);
        }

        // Create default regular user
        if (!userRepository.existsByUsername("user")) {
            User user = new User();
            user.setUsername("user");
            user.setEmail("user@example.com");
            user.setPassword(passwordEncoder.encode("user123"));
            user.setFirstName("Regular");
            user.setLastName("User");
            user.setRole(User.Role.USER);
            userRepository.save(user);
        }

        // Create sample students
        if (studentRepository.count() == 0) {
            // Student with sport activities
            Student student1 = new Student();
            student1.setFirstName("John");
            student1.setLastName("Doe");
            student1.setEmail("john.doe@school.com");
            student1.setPhoneNumber("123-456-7890");
            student1.setDateOfBirth(LocalDate.of(2005, 5, 15));
            student1.setAddress("123 Main St, City, State");
            student1.setStudentId("STU001");
            student1.setGradeLevel("10th Grade");
            Student savedStudent1 = studentRepository.save(student1);

            // Add sport activities for student1
            SportActivity basketball = new SportActivity();
            basketball.setSportName("Basketball");
            basketball.setPosition("Point Guard");
            basketball.setTeamName("School Lakers");
            basketball.setStartDate(LocalDate.of(2023, 9, 1));
            basketball.setCoachName("Coach Johnson");
            basketball.setSkillLevel("Intermediate");
            basketball.setStudent(savedStudent1);
            sportActivityRepository.save(basketball);

            SportActivity soccer = new SportActivity();
            soccer.setSportName("Soccer");
            soccer.setPosition("Midfielder");
            soccer.setTeamName("School Eagles");
            soccer.setStartDate(LocalDate.of(2023, 8, 15));
            soccer.setCoachName("Coach Smith");
            soccer.setSkillLevel("Advanced");
            soccer.setStudent(savedStudent1);
            sportActivityRepository.save(soccer);

            // Student without sport activities
            Student student2 = new Student();
            student2.setFirstName("Jane");
            student2.setLastName("Smith");
            student2.setEmail("jane.smith@school.com");
            student2.setPhoneNumber("987-654-3210");
            student2.setDateOfBirth(LocalDate.of(2006, 3, 20));
            student2.setAddress("456 Oak Ave, City, State");
            student2.setStudentId("STU002");
            student2.setGradeLevel("9th Grade");
            studentRepository.save(student2);

            // Another student with sport activities
            Student student3 = new Student();
            student3.setFirstName("Mike");
            student3.setLastName("Johnson");
            student3.setEmail("mike.johnson@school.com");
            student3.setPhoneNumber("555-123-4567");
            student3.setDateOfBirth(LocalDate.of(2004, 11, 8));
            student3.setAddress("789 Pine Rd, City, State");
            student3.setStudentId("STU003");
            student3.setGradeLevel("11th Grade");
            Student savedStudent3 = studentRepository.save(student3);

            // Add sport activity for student3
            SportActivity tennis = new SportActivity();
            tennis.setSportName("Tennis");
            tennis.setPosition("Singles Player");
            tennis.setTeamName("School Aces");
            tennis.setStartDate(LocalDate.of(2023, 9, 10));
            tennis.setCoachName("Coach Williams");
            tennis.setSkillLevel("Advanced");
            tennis.setAchievements("Regional Champion 2023");
            tennis.setStudent(savedStudent3);
            sportActivityRepository.save(tennis);

            System.out.println("Sample data initialized successfully!");
            System.out.println("Admin user: username=admin, password=admin123");
            System.out.println("Regular user: username=user, password=user123");
        }
    }
}