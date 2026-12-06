package com.cezar.taskapi.service;

import com.cezar.taskapi.dto.TaskRequest;
import com.cezar.taskapi.dto.TaskResponse;
import com.cezar.taskapi.dto.TaskStatsResponse;
import com.cezar.taskapi.exception.ForbiddenOperationException;
import com.cezar.taskapi.exception.ResourceNotFoundException;
import com.cezar.taskapi.model.Task;
import com.cezar.taskapi.model.TaskPriority;
import com.cezar.taskapi.model.TaskStatus;
import com.cezar.taskapi.model.User;
import com.cezar.taskapi.repository.TaskRepository;
import com.cezar.taskapi.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    @Transactional
    public TaskResponse create(Long userId, TaskRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Task task = new Task();
        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription());
        task.setStatus(request.getStatus() != null ? request.getStatus() : TaskStatus.PENDING);
        task.setPriority(request.getPriority() != null ? request.getPriority() : TaskPriority.MEDIUM);
        task.setCategory(normalizeCategory(request.getCategory()));
        task.setDueDate(request.getDueDate());
        task.setUser(user);

        Task savedTask = taskRepository.save(task);
        return mapToResponse(savedTask);
    }

    @Transactional(readOnly = true)
    public Page<TaskResponse> findAllByUser(Long userId, Pageable pageable) {
        return taskRepository.findByUserId(userId, pageable)
                .map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public Page<TaskResponse> findByUserAndStatus(Long userId, TaskStatus status, Pageable pageable) {
        return taskRepository.findByUserIdAndStatus(userId, status, pageable)
                .map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public Page<TaskResponse> searchTasks(
            Long userId,
            String query,
            TaskStatus status,
            TaskPriority priority,
            String category,
            Pageable pageable) {

        Specification<Task> spec = (root, criteriaQuery, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("user").get("id"), userId));

            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }

            if (priority != null) {
                predicates.add(cb.equal(root.get("priority"), priority));
            }

            if (category != null && !category.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("category")), category.trim().toLowerCase()));
            }

            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.trim().toLowerCase() + "%";
                Predicate titleMatch = cb.like(cb.lower(root.get("title")), pattern);
                Predicate descriptionMatch = cb.like(cb.lower(cb.coalesce(root.get("description"), "")), pattern);
                Predicate categoryMatch = cb.like(cb.lower(cb.coalesce(root.get("category"), "")), pattern);
                predicates.add(cb.or(titleMatch, descriptionMatch, categoryMatch));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return taskRepository.findAll(spec, pageable).map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public TaskStatsResponse getStats(Long userId) {
        List<Task> tasks = taskRepository.findByUserId(userId);

        Map<TaskStatus, Long> byStatus = new EnumMap<>(TaskStatus.class);
        for (TaskStatus status : TaskStatus.values()) {
            byStatus.put(status, 0L);
        }

        Map<TaskPriority, Long> byPriority = new EnumMap<>(TaskPriority.class);
        for (TaskPriority priority : TaskPriority.values()) {
            byPriority.put(priority, 0L);
        }

        LocalDate today = LocalDate.now();
        long overdueCount = 0L;

        for (Task task : tasks) {
            byStatus.merge(task.getStatus(), 1L, Long::sum);
            byPriority.merge(task.getPriority(), 1L, Long::sum);

            boolean isActive = task.getStatus() != TaskStatus.COMPLETED
                    && task.getStatus() != TaskStatus.CANCELLED;
            if (isActive && task.getDueDate() != null && task.getDueDate().isBefore(today)) {
                overdueCount++;
            }
        }

        long total = tasks.size();
        long completed = byStatus.getOrDefault(TaskStatus.COMPLETED, 0L);
        double completionRate = total == 0
                ? 0.0
                : Math.round((completed * 1000.0) / total) / 10.0;

        return new TaskStatsResponse(total, byStatus, byPriority, completionRate, overdueCount);
    }

    @Transactional(readOnly = true)
    public TaskResponse findById(Long taskId, Long userId) {
        Task task = getOwnedTask(taskId, userId);
        return mapToResponse(task);
    }

    @Transactional
    public TaskResponse update(Long taskId, Long userId, TaskRequest request) {
        Task task = getOwnedTask(taskId, userId);

        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription());
        if (request.getStatus() != null) {
            task.setStatus(request.getStatus());
        }
        if (request.getPriority() != null) {
            task.setPriority(request.getPriority());
        }
        task.setCategory(normalizeCategory(request.getCategory()));
        task.setDueDate(request.getDueDate());

        Task updatedTask = taskRepository.save(task);
        return mapToResponse(updatedTask);
    }

    @Transactional
    public void delete(Long taskId, Long userId) {
        Task task = getOwnedTask(taskId, userId);
        taskRepository.delete(task);
    }

    private Task getOwnedTask(Long taskId, Long userId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        if (!task.getUser().getId().equals(userId)) {
            throw new ForbiddenOperationException("Access denied");
        }

        return task;
    }

    private String normalizeCategory(String category) {
        if (category == null || category.isBlank()) {
            return null;
        }
        return category.trim();
    }

    private TaskResponse mapToResponse(Task task) {
        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getStatus(),
                task.getPriority(),
                task.getCategory(),
                task.getDueDate(),
                task.getCreatedAt(),
                task.getUpdatedAt(),
                task.getUser().getId()
        );
    }
}
