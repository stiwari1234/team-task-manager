package com.teamtaskmanager.repository;

import com.teamtaskmanager.model.Project;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    List<Project> findAllByOrderByCreatedAtDesc();

    @Query("""
            select distinct project from Project project
            left join project.members member
            where project.owner.id = :userId or member.user.id = :userId
            order by project.createdAt desc
            """)
    List<Project> findVisibleToUser(@Param("userId") Long userId);
}
