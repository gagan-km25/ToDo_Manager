import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { TaskService } from '../../../core/services/task.service';
import { Task } from '../../../core/models/task.model';
import { TaskFormComponent } from '../task-form/task-form.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, FormsModule, TaskFormComponent],
  templateUrl: './task-list.component.html',
  styleUrl: './task-list.component.css',
})
export class TaskListComponent implements OnInit {
  tasks: Task[] = [];
  loading = true;
  errorMessage = '';
  successMessage = '';

  searchTerm = '';
  statusFilter = '';
  private searchInput$ = new Subject<string>();

  showForm = false;
  editingTask: Task | null = null;

  confirmingDeleteId: string | null = null;

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.loadTasks();

    this.searchInput$.pipe(debounceTime(350), distinctUntilChanged()).subscribe(() => this.loadTasks());
  }

  onSearchChange(): void {
    this.searchInput$.next(this.searchTerm);
  }

  loadTasks(): void {
    this.loading = true;
    this.errorMessage = '';

    this.taskService.getTasks(this.searchTerm || undefined, this.statusFilter || undefined).subscribe({
      next: (res) => {
        this.tasks = res.tasks;
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Could not load tasks.';
        this.loading = false;
      },
    });
  }

  openCreateForm(): void {
    this.editingTask = null;
    this.showForm = true;
  }

  openEditForm(task: Task): void {
    this.editingTask = task;
    this.showForm = true;
  }

  onFormClose(): void {
    this.showForm = false;
    this.editingTask = null;
  }

  onFormSaved(): void {
    this.showForm = false;
    this.successMessage = this.editingTask ? 'Task updated successfully.' : 'Task created successfully.';
    this.editingTask = null;
    this.loadTasks();
    this.clearSuccessLater();
  }

  askDelete(taskId: string): void {
    this.confirmingDeleteId = taskId;
  }

  cancelDelete(): void {
    this.confirmingDeleteId = null;
  }

  confirmDelete(taskId: string): void {
    this.taskService.deleteTask(taskId).subscribe({
      next: () => {
        this.confirmingDeleteId = null;
        this.successMessage = 'Task deleted.';
        this.loadTasks();
        this.clearSuccessLater();
      },
      error: (err) => {
        this.confirmingDeleteId = null;
        this.errorMessage = err?.error?.message || 'Could not delete the task.';
      },
    });
  }

  private clearSuccessLater(): void {
    setTimeout(() => (this.successMessage = ''), 3000);
  }
}
