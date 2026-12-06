package com.cezar.taskapi.controller;

import com.cezar.taskapi.dto.TaskRequest;
import com.cezar.taskapi.dto.TaskResponse;
import com.cezar.taskapi.dto.TaskStatsResponse;
import com.cezar.taskapi.model.TaskPriority;
import com.cezar.taskapi.model.TaskStatus;
import com.cezar.taskapi.model.User;
import com.cezar.taskapi.service.TaskService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Set;

@RestController
@RequestMapping("/api/tasks")
@Tag(name = "Tasks", description = "Full task lifecycle CRUD, dynamic filtering, and user analytics")
@SecurityRequirement(name = "Bearer Authentication")
public class TaskController {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "id", "title", "status", "priority", "category", "dueDate", "createdAt", "updatedAt"
    );

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @PostMapping
    @Operation(summary = "Create task", description = "Creates a new task owned by the authenticated user")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Task created successfully",
                    content = @Content(schema = @Schema(implementation = TaskResponse.class))),
            @ApiResponse(responseCode = "400", description = "Invalid task payload"),
            @ApiResponse(responseCode = "403", description = "Missing or invalid JWT token")
    })
    public ResponseEntity<TaskResponse> create(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody TaskRequest request) {
        TaskResponse response = taskService.create(user.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    @Operation(summary = "List and filter tasks", description = "Returns a paginated list of tasks owned by the authenticated user with keyword search, status/priority/category filters, and sorting")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Paginated task list"),
            @ApiResponse(responseCode = "403", description = "Missing or invalid JWT token")
    })
    public ResponseEntity<Page<TaskResponse>> getAll(
            @AuthenticationPrincipal User user,
            @Parameter(description = "Case-insensitive keyword search across title, description, and category")
            @RequestParam(required = false) String q,
            @Parameter(description = "Filter by workflow status")
            @RequestParam(required = false) TaskStatus status,
            @Parameter(description = "Filter by priority level")
            @RequestParam(required = false) TaskPriority priority,
            @Parameter(description = "Filter by category")
            @RequestParam(required = false) String category,
            @Parameter(description = "Zero-based page index")
            @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size (1 to 100)")
            @RequestParam(defaultValue = "20") int size,
            @Parameter(description = "Sort field (createdAt, dueDate, priority, status, title, updatedAt)")
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "Sort direction: ASC or DESC")
            @RequestParam(defaultValue = "DESC") String direction) {

        String safeSortBy = ALLOWED_SORT_FIELDS.contains(sortBy) ? sortBy : "createdAt";
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Sort.Direction sortDirection = "ASC".equalsIgnoreCase(direction)
                ? Sort.Direction.ASC
                : Sort.Direction.DESC;

        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(sortDirection, safeSortBy));

        Page<TaskResponse> tasks = taskService.searchTasks(
                user.getId(), q, status, priority, category, pageable
        );

        return ResponseEntity.ok(tasks);
    }

    @GetMapping("/stats")
    @Operation(summary = "Get task analytics", description = "Returns aggregated task metrics (totals by status and priority, completion rate, and overdue count) for the authenticated user")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Aggregated task metrics",
                    content = @Content(schema = @Schema(implementation = TaskStatsResponse.class))),
            @ApiResponse(responseCode = "403", description = "Missing or invalid JWT token")
    })
    public ResponseEntity<TaskStatsResponse> getStats(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(taskService.getStats(user.getId()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get task by ID", description = "Retrieves a single task owned by the authenticated user")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Task found",
                    content = @Content(schema = @Schema(implementation = TaskResponse.class))),
            @ApiResponse(responseCode = "403", description = "Access denied or invalid JWT token"),
            @ApiResponse(responseCode = "404", description = "Task not found")
    })
    public ResponseEntity<TaskResponse> getById(
            @AuthenticationPrincipal User user,
            @Parameter(description = "Task ID") @PathVariable Long id) {
        TaskResponse response = taskService.findById(id, user.getId());
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update task", description = "Updates an existing task owned by the authenticated user")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Task updated successfully",
                    content = @Content(schema = @Schema(implementation = TaskResponse.class))),
            @ApiResponse(responseCode = "400", description = "Invalid task payload"),
            @ApiResponse(responseCode = "403", description = "Access denied or invalid JWT token"),
            @ApiResponse(responseCode = "404", description = "Task not found")
    })
    public ResponseEntity<TaskResponse> update(
            @AuthenticationPrincipal User user,
            @Parameter(description = "Task ID") @PathVariable Long id,
            @Valid @RequestBody TaskRequest request) {
        TaskResponse response = taskService.update(id, user.getId(), request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete task", description = "Permanently deletes a task owned by the authenticated user")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Task deleted successfully"),
            @ApiResponse(responseCode = "403", description = "Access denied or invalid JWT token"),
            @ApiResponse(responseCode = "404", description = "Task not found")
    })
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal User user,
            @Parameter(description = "Task ID") @PathVariable Long id) {
        taskService.delete(id, user.getId());
        return ResponseEntity.noContent().build();
    }
}
