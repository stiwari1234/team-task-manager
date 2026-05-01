package com.teamtaskmanager.repository;

import com.teamtaskmanager.model.TaskItem;
import com.teamtaskmanager.model.TaskStatus;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TaskItemRepository extends JpaRepository<TaskItem, Long> {

    List<TaskItem> findAllByOrderByDueDateAscCreatedAtDesc();

    List<TaskItem> findByProjectIdOrderByDueDateAscCreatedAtDesc(Long projectId);

    List<TaskItem> findByAssignedToIdOrderByDueDateAscCreatedAtDesc(Long assignedToId);

    long countByStatus(TaskStatus status);

    long countByAssignedToId(Long assignedToId);

    long countByStatusNotAndDueDateBefore(TaskStatus status, LocalDate date);

    long countByStatusNotAndDueDateBetween(TaskStatus status, LocalDate start, LocalDate end);

    @Query("""
            select distinct task from TaskItem task
            left join task.project.members member
            where task.project.owner.id = :userId
               or member.user.id = :userId
               or task.assignedTo.id = :userId
            order by task.dueDate asc, task.createdAt desc
            """)
    List<TaskItem> findVisibleToUser(@Param("userId") Long userId);

    @Query("""
            select distinct task from TaskItem task
            left join task.project.members member
            where (task.project.owner.id = :userId
               or member.user.id = :userId
               or task.assignedTo.id = :userId)
              and task.status <> :doneStatus
              and task.dueDate < :today
            order by task.dueDate asc, task.createdAt desc
            """)
    List<TaskItem> findOverdueVisibleToUser(
            @Param("userId") Long userId,
            @Param("doneStatus") TaskStatus doneStatus,
            @Param("today") LocalDate today
    );
}
