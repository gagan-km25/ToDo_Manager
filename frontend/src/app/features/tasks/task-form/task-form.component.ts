import { Component, EventEmitter, inject, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Task } from '../../../core/models/task.model';
import { TaskService } from '../../../core/services/task.service';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-form.component.html',
  styleUrl: './task-form.component.css',
})
export class TaskFormComponent implements OnChanges {
  private fb = inject(FormBuilder);
  private taskService = inject(TaskService);

  @Input() task: Task | null = null; // null = creating a new task
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  submitting = false;
  errorMessage = '';

  form = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', [Validators.maxLength(1000)]],
    status: ['pending', [Validators.required]],
    dueDate: ['', [Validators.required]],
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['task']) {
      if (this.task) {
        this.form.patchValue({
          title: this.task.title,
          description: this.task.description || '',
          status: this.task.status,
          dueDate: this.task.dueDate ? this.task.dueDate.substring(0, 10) : '',
        });
      } else {
        this.form.reset({ title: '', description: '', status: 'pending', dueDate: '' });
      }
    }
  }

  get f() {
    return this.form.controls;
  }

  get isEditMode(): boolean {
    return !!this.task;
  }

  onSubmit(): void {
    this.errorMessage = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;
    const payload = this.form.getRawValue() as {
      title: string;
      description: string;
      status: string;
      dueDate: string;
    };

    const request$ = this.isEditMode
      ? this.taskService.updateTask(this.task!._id, payload)
      : this.taskService.createTask(payload);

    request$.subscribe({
      next: () => {
        this.submitting = false;
        this.saved.emit();
      },
      error: (err) => {
        this.submitting = false;
        this.errorMessage = err?.error?.message || 'Could not save the task. Please try again.';
      },
    });
  }

  onCancel(): void {
    this.close.emit();
  }
}
