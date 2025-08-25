package com.studentmanagement.student_management_backend.service;


import com.studentmanagement.student_management_backend.entity.SportActivity;
import com.studentmanagement.student_management_backend.entity.Student;
import com.studentmanagement.student_management_backend.repository.SportActivityRepository;
import com.studentmanagement.student_management_backend.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class StudentService {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private SportActivityRepository sportActivityRepository;

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public List<Student> getStudentsWithSportActivities() {
        return studentRepository.findStudentsWithSportActivities();
    }

    public Optional<Student> getStudentById(Long id) {
        return studentRepository.findById(id);
    }

    public Optional<Student> getStudentByIdWithSportActivities(Long id) {
        return studentRepository.findByIdWithSportActivities(id);
    }

    public Optional<Student> getStudentByStudentId(String studentId) {
        return studentRepository.findByStudentId(studentId);
    }

    public Student createStudent(Student student) {
        if (studentRepository.existsByStudentId(student.getStudentId())) {
            throw new RuntimeException("Student ID already exists: " + student.getStudentId());
        }
        if (studentRepository.existsByEmail(student.getEmail())) {
            throw new RuntimeException("Email already exists: " + student.getEmail());
        }
        return studentRepository.save(student);
    }

    public Student updateStudent(Long id, Student studentDetails) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found with id: " + id));

        // Check if student ID or email is being changed and already exists
        if (!student.getStudentId().equals(studentDetails.getStudentId()) &&
                studentRepository.existsByStudentId(studentDetails.getStudentId())) {
            throw new RuntimeException("Student ID already exists: " + studentDetails.getStudentId());
        }
        if (!student.getEmail().equals(studentDetails.getEmail()) &&
                studentRepository.existsByEmail(studentDetails.getEmail())) {
            throw new RuntimeException("Email already exists: " + studentDetails.getEmail());
        }

        student.setFirstName(studentDetails.getFirstName());
        student.setLastName(studentDetails.getLastName());
        student.setEmail(studentDetails.getEmail());
        student.setPhoneNumber(studentDetails.getPhoneNumber());
        student.setDateOfBirth(studentDetails.getDateOfBirth());
        student.setAddress(studentDetails.getAddress());
        student.setStudentId(studentDetails.getStudentId());
        student.setGradeLevel(studentDetails.getGradeLevel());

        return studentRepository.save(student);
    }

    public void deleteStudent(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found with id: " + id));
        studentRepository.delete(student);
    }

    public List<Student> searchStudents(String keyword) {
        return studentRepository.findByKeyword(keyword);
    }

    public List<Student> getStudentsByGradeLevel(String gradeLevel) {
        return studentRepository.findByGradeLevel(gradeLevel);
    }

    public SportActivity addSportActivityToStudent(Long studentId, SportActivity sportActivity) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found with id: " + studentId));

        sportActivity.setStudent(student);
        return sportActivityRepository.save(sportActivity);
    }

    public List<SportActivity> getStudentSportActivities(Long studentId) {
        return sportActivityRepository.findByStudentId(studentId);
    }

    public List<SportActivity> getStudentActiveSportActivities(Long studentId) {
        return sportActivityRepository.findActiveActivitiesByStudentId(studentId);
    }

    public SportActivity updateSportActivity(Long activityId, SportActivity activityDetails) {
        SportActivity activity = sportActivityRepository.findById(activityId)
                .orElseThrow(() -> new RuntimeException("Sport activity not found with id: " + activityId));

        activity.setSportName(activityDetails.getSportName());
        activity.setPosition(activityDetails.getPosition());
        activity.setTeamName(activityDetails.getTeamName());
        activity.setStartDate(activityDetails.getStartDate());
        activity.setEndDate(activityDetails.getEndDate());
        activity.setAchievements(activityDetails.getAchievements());
        activity.setCoachName(activityDetails.getCoachName());
        activity.setSkillLevel(activityDetails.getSkillLevel());
        activity.setIsActive(activityDetails.getIsActive());

        return sportActivityRepository.save(activity);
    }

    public void deleteSportActivity(Long activityId) {
        SportActivity activity = sportActivityRepository.findById(activityId)
                .orElseThrow(() -> new RuntimeException("Sport activity not found with id: " + activityId));
        sportActivityRepository.delete(activity);
    }

    public boolean hasStudentSportActivities(Long studentId) {
        List<SportActivity> activities = sportActivityRepository.findActiveActivitiesByStudentId(studentId);
        return !activities.isEmpty();
    }
}