package com.studentmanagement.student_management_backend.controller;



import com.studentmanagement.student_management_backend.entity.SportActivity;
import com.studentmanagement.student_management_backend.entity.Student;
import com.studentmanagement.student_management_backend.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "http://localhost:3000")
public class StudentController {

    @Autowired
    private StudentService studentService;

    // Get all students (basic info only)
    @GetMapping
    public ResponseEntity<List<Student>> getAllStudents() {
        List<Student> students = studentService.getAllStudents();
        return ResponseEntity.ok(students);
    }

    // Get students with sport activities (for detailed grid - special access)
    @GetMapping("/with-sports")
    public ResponseEntity<List<Student>> getStudentsWithSportActivities() {
        List<Student> students = studentService.getStudentsWithSportActivities();
        return ResponseEntity.ok(students);
    }

    // Get student by ID (basic info)
    @GetMapping("/{id}")
    public ResponseEntity<Student> getStudentById(@PathVariable Long id) {
        Optional<Student> student = studentService.getStudentById(id);
        return student.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Get student detailed info with sport activities (special access - only for students with sports)
    @GetMapping("/{id}/detailed")
    public ResponseEntity<?> getStudentDetailedInfo(@PathVariable Long id) {
        Optional<Student> studentOpt = studentService.getStudentByIdWithSportActivities(id);

        if (studentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Student student = studentOpt.get();

        // Special business rule: Only students with sport activities can view detailed grid info
        if (!student.hasSportActivities()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Access denied: Detailed information is only available for students with sport activities");
        }

        return ResponseEntity.ok(student);
    }

    // Create new student
    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('USER')")
    public ResponseEntity<?> createStudent(@Valid @RequestBody Student student) {
        try {
            Student savedStudent = studentService.createStudent(student);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedStudent);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Update student
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('USER')")
    public ResponseEntity<?> updateStudent(@PathVariable Long id, @Valid @RequestBody Student studentDetails) {
        try {
            Student updatedStudent = studentService.updateStudent(id, studentDetails);
            return ResponseEntity.ok(updatedStudent);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Delete student
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteStudent(@PathVariable Long id) {
        try {
            studentService.deleteStudent(id);
            return ResponseEntity.ok().body("Student deleted successfully");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Search students
    @GetMapping("/search")
    public ResponseEntity<List<Student>> searchStudents(@RequestParam String keyword) {
        List<Student> students = studentService.searchStudents(keyword);
        return ResponseEntity.ok(students);
    }

    // Get students by grade level
    @GetMapping("/grade/{gradeLevel}")
    public ResponseEntity<List<Student>> getStudentsByGradeLevel(@PathVariable String gradeLevel) {
        List<Student> students = studentService.getStudentsByGradeLevel(gradeLevel);
        return ResponseEntity.ok(students);
    }

    // Add sport activity to student
    @PostMapping("/{studentId}/sport-activities")
    @PreAuthorize("hasRole('ADMIN') or hasRole('USER')")
    public ResponseEntity<?> addSportActivityToStudent(@PathVariable Long studentId,
                                                       @Valid @RequestBody SportActivity sportActivity) {
        try {
            SportActivity savedActivity = studentService.addSportActivityToStudent(studentId, sportActivity);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedActivity);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Get student's sport activities
    @GetMapping("/{studentId}/sport-activities")
    public ResponseEntity<List<SportActivity>> getStudentSportActivities(@PathVariable Long studentId) {
        List<SportActivity> activities = studentService.getStudentSportActivities(studentId);
        return ResponseEntity.ok(activities);
    }

    // Get student's active sport activities
    @GetMapping("/{studentId}/sport-activities/active")
    public ResponseEntity<List<SportActivity>> getStudentActiveSportActivities(@PathVariable Long studentId) {
        List<SportActivity> activities = studentService.getStudentActiveSportActivities(studentId);
        return ResponseEntity.ok(activities);
    }

    // Update sport activity
    @PutMapping("/sport-activities/{activityId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('USER')")
    public ResponseEntity<?> updateSportActivity(@PathVariable Long activityId,
                                                 @Valid @RequestBody SportActivity activityDetails) {
        try {
            SportActivity updatedActivity = studentService.updateSportActivity(activityId, activityDetails);
            return ResponseEntity.ok(updatedActivity);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Delete sport activity
    @DeleteMapping("/sport-activities/{activityId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('USER')")
    public ResponseEntity<?> deleteSportActivity(@PathVariable Long activityId) {
        try {
            studentService.deleteSportActivity(activityId);
            return ResponseEntity.ok().body("Sport activity deleted successfully");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Check if student has sport activities (utility endpoint)
    @GetMapping("/{studentId}/has-sports")
    public ResponseEntity<Boolean> hasStudentSportActivities(@PathVariable Long studentId) {
        boolean hasSports = studentService.hasStudentSportActivities(studentId);
        return ResponseEntity.ok(hasSports);
    }
}
