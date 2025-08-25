package com.studentmanagement.student_management_backend.repository;


import com.studentmanagement.student_management_backend.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    Optional<Student> findByStudentId(String studentId);

    Optional<Student> findByEmail(String email);

    boolean existsByStudentId(String studentId);

    boolean existsByEmail(String email);

    @Query("SELECT s FROM Student s LEFT JOIN FETCH s.sportActivities WHERE s.id = :id")
    Optional<Student> findByIdWithSportActivities(@Param("id") Long id);

    @Query("SELECT DISTINCT s FROM Student s LEFT JOIN FETCH s.sportActivities sa WHERE sa.isActive = true OR sa IS NULL")
    List<Student> findAllWithActiveSportActivities();

    @Query("SELECT DISTINCT s FROM Student s JOIN s.sportActivities sa WHERE sa.isActive = true")
    List<Student> findStudentsWithSportActivities();

    @Query("SELECT s FROM Student s WHERE s.firstName LIKE %:keyword% OR s.lastName LIKE %:keyword% OR s.email LIKE %:keyword% OR s.studentId LIKE %:keyword%")
    List<Student> findByKeyword(@Param("keyword") String keyword);

    List<Student> findByGradeLevel(String gradeLevel);
}
