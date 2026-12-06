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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("TaskService Unit Tests")
class TaskServiceTest {

    @Mock
    private TaskRepository taskRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private TaskService taskService;

    private User user;
    private Task task;
    private TaskRequest taskRequest;

    @BeforeEach
    void setUp() {
        user = new User();
        user.setId(1L);
        user.setName("Alex Rivera");
        user.setEmail("alex@taskapi.dev");
        user.setPassword("encoded-password");

        task = new Task();
        task.setId(1L);
        task.setTitle("Optimize PostgreSQL indexes");
        task.setDescription("Add composite index for user task queries");
        task.setStatus(TaskStatus.PENDING);
        task.setPriority(TaskPriority.HIGH);
        task.setCategory("Database");
        task.setDueDate(LocalDate.now().plusDays(3));
        task.setUser(user);
        task.setCreatedAt(LocalDateTime.now());
        task.setUpdatedAt(LocalDateTime.now());

        taskRequest = new TaskRequest();
        taskRequest.setTitle("Optimize PostgreSQL indexes");
        taskRequest.setDescription("Add composite index for user task queries");
        taskRequest.setStatus(TaskStatus.PENDING);
        taskRequest.setPriority(TaskPriority.HIGH);
        taskRequest.setCategory("Database");
        taskRequest.setDueDate(LocalDate.now().plusDays(3));
    }

    @Test
    @DisplayName("Should create task with category and dueDate")
    void shouldCreateTaskSuccessfully() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(taskRepository.save(any(Task.class))).thenReturn(task);

        TaskResponse response = taskService.create(1L, taskRequest);

        assertNotNull(response);
        assertEquals("Optimize PostgreSQL indexes", response.getTitle());
        assertEquals(TaskStatus.PENDING, response.getStatus());
        assertEquals(TaskPriority.HIGH, response.getPriority());
        assertEquals("Database", response.getCategory());
        assertEquals(task.getDueDate(), response.getDueDate());
        verify(taskRepository, times(1)).save(any(Task.class));
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when user does not exist")
    void shouldThrowWhenUserNotFound() {
        when(userRepository.findById(999L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class,
                () -> taskService.create(999L, taskRequest));

        assertEquals("User not found", exception.getMessage());
        verify(taskRepository, never()).save(any(Task.class));
    }

    @Test
    @DisplayName("Should list paginated user tasks")
    void shouldListUserTasks() {
        Pageable pageable = PageRequest.of(0, 10);
        Page<Task> taskPage = new PageImpl<>(List.of(task));
        when(taskRepository.findByUserId(1L, pageable)).thenReturn(taskPage);

        Page<TaskResponse> response = taskService.findAllByUser(1L, pageable);

        assertNotNull(response);
        assertEquals(1, response.getTotalElements());
        assertEquals("Database", response.getContent().get(0).getCategory());
    }

    @Test
    @DisplayName("Should retrieve task by ID for owner")
    void shouldFindTaskById() {
        when(taskRepository.findById(1L)).thenReturn(Optional.of(task));

        TaskResponse response = taskService.findById(1L, 1L);

        assertNotNull(response);
        assertEquals("Optimize PostgreSQL indexes", response.getTitle());
        assertEquals(1L, response.getUserId());
    }

    @Test
    @DisplayName("Should throw ForbiddenOperationException when accessing another user's task")
    void shouldThrowWhenAccessingOtherUserTask() {
        when(taskRepository.findById(1L)).thenReturn(Optional.of(task));

        ForbiddenOperationException exception = assertThrows(ForbiddenOperationException.class,
                () -> taskService.findById(1L, 999L));

        assertEquals("Access denied", exception.getMessage());
    }

    @Test
    @DisplayName("Should update task including category and dueDate")
    void shouldUpdateTaskSuccessfully() {
        LocalDate newDueDate = LocalDate.now().plusDays(10);
        TaskRequest updateRequest = new TaskRequest();
        updateRequest.setTitle("Updated index strategy");
        updateRequest.setDescription("Switched to partial index");
        updateRequest.setStatus(TaskStatus.COMPLETED);
        updateRequest.setPriority(TaskPriority.LOW);
        updateRequest.setCategory("Performance");
        updateRequest.setDueDate(newDueDate);

        Task updatedTask = new Task();
        updatedTask.setId(1L);
        updatedTask.setTitle("Updated index strategy");
        updatedTask.setDescription("Switched to partial index");
        updatedTask.setStatus(TaskStatus.COMPLETED);
        updatedTask.setPriority(TaskPriority.LOW);
        updatedTask.setCategory("Performance");
        updatedTask.setDueDate(newDueDate);
        updatedTask.setUser(user);
        updatedTask.setCreatedAt(LocalDateTime.now());
        updatedTask.setUpdatedAt(LocalDateTime.now());

        when(taskRepository.findById(1L)).thenReturn(Optional.of(task));
        when(taskRepository.save(any(Task.class))).thenReturn(updatedTask);

        TaskResponse response = taskService.update(1L, 1L, updateRequest);

        assertNotNull(response);
        assertEquals("Updated index strategy", response.getTitle());
        assertEquals(TaskStatus.COMPLETED, response.getStatus());
        assertEquals("Performance", response.getCategory());
        assertEquals(newDueDate, response.getDueDate());
    }

    @Test
    @DisplayName("Should delete owned task")
    void shouldDeleteTaskSuccessfully() {
        when(taskRepository.findById(1L)).thenReturn(Optional.of(task));
        doNothing().when(taskRepository).delete(task);

        assertDoesNotThrow(() -> taskService.delete(1L, 1L));
        verify(taskRepository, times(1)).delete(task);
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when deleting missing task")
    void shouldThrowWhenDeletingNonExistentTask() {
        when(taskRepository.findById(999L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class,
                () -> taskService.delete(999L, 1L));

        assertEquals("Task not found", exception.getMessage());
        verify(taskRepository, never()).delete(any(Task.class));
    }

    @Test
    @DisplayName("Should compute accurate task stats including completionRate and overdueCount")
    void shouldComputeTaskStatsAccurately() {
        Task completedTask = new Task();
        completedTask.setStatus(TaskStatus.COMPLETED);
        completedTask.setPriority(TaskPriority.HIGH);
        completedTask.setDueDate(LocalDate.now().minusDays(2)); // completed, so NOT overdue

        Task overdueTask = new Task();
        overdueTask.setStatus(TaskStatus.IN_PROGRESS);
        overdueTask.setPriority(TaskPriority.URGENT);
        overdueTask.setDueDate(LocalDate.now().minusDays(1)); // active + past due = overdue

        Task futureTask = new Task();
        futureTask.setStatus(TaskStatus.PENDING);
        futureTask.setPriority(TaskPriority.MEDIUM);
        futureTask.setDueDate(LocalDate.now().plusDays(5));

        Task cancelledPastTask = new Task();
        cancelledPastTask.setStatus(TaskStatus.CANCELLED);
        cancelledPastTask.setPriority(TaskPriority.LOW);
        cancelledPastTask.setDueDate(LocalDate.now().minusDays(4)); // cancelled, so NOT overdue

        when(taskRepository.findByUserId(1L))
                .thenReturn(List.of(completedTask, overdueTask, futureTask, cancelledPastTask));

        TaskStatsResponse stats = taskService.getStats(1L);

        assertEquals(4L, stats.total());
        assertEquals(1L, stats.byStatus().get(TaskStatus.COMPLETED));
        assertEquals(1L, stats.byStatus().get(TaskStatus.IN_PROGRESS));
        assertEquals(1L, stats.byStatus().get(TaskStatus.PENDING));
        assertEquals(1L, stats.byStatus().get(TaskStatus.CANCELLED));
        assertEquals(1L, stats.byPriority().get(TaskPriority.URGENT));
        assertEquals(25.0, stats.completionRate());
        assertEquals(1L, stats.overdueCount());
    }
}
