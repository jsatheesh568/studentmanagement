package com.studentmanagement.student_management_backend.repository;


import com.studentmanagement.student_management_backend.entity.SportActivity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SportActivityRepository extends JpaRepository<SportActivity, Long> {

    List<SportActivity> findByStudentId(Long studentId);

    List<SportActivity> findByStudentIdAndIsActive(Long studentId, Boolean isActive);

    List<SportActivity> findBySportName(String sportName);

    List<SportActivity> findByIsActive(Boolean isActive);

    @Query("SELECT sa FROM SportActivity sa WHERE sa.student.id = :studentId AND sa.isActive = true")
    List<SportActivity> findActiveActivitiesByStudentId(@Param("studentId") Long studentId);

    @Query("SELECT DISTINCT sa.sportName FROM SportActivity sa WHERE sa.isActive = true")
    List<String> findDistinctActiveSportNames();

    @Query("SELECT sa FROM SportActivity sa WHERE sa.sportName LIKE %:keyword% OR sa.teamName LIKE %:keyword% OR sa.coachName LIKE %:keyword%")
    List<SportActivity> findByKeyword(@Param("keyword") String keyword);
}
