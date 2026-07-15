import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Task, TaskStats } from '../models/task.model';

interface TasksResponse {
  success: boolean;
  count: number;
  tasks: Task[];
}

interface TaskResponse {
  success: boolean;
  message: string;
  task: Task;
}

interface StatsResponse {
  success: boolean;
  stats: TaskStats;
}

export interface TaskPayload {
  title: string;
  description?: string;
  status: string;
  dueDate: string;
}

@Injectable({ providedIn: 'root' })
export class TaskService {
  private baseUrl = `${environment.apiUrl}/tasks`;

  constructor(private http: HttpClient) {}

  getTasks(search?: string, status?: string): Observable<TasksResponse> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (status) params = params.set('status', status);
    return this.http.get<TasksResponse>(this.baseUrl, { params });
  }

  getTask(id: string): Observable<TaskResponse> {
    return this.http.get<TaskResponse>(`${this.baseUrl}/${id}`);
  }

  createTask(payload: TaskPayload): Observable<TaskResponse> {
    return this.http.post<TaskResponse>(this.baseUrl, payload);
  }

  updateTask(id: string, payload: Partial<TaskPayload>): Observable<TaskResponse> {
    return this.http.put<TaskResponse>(`${this.baseUrl}/${id}`, payload);
  }

  deleteTask(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/${id}`);
  }

  getStats(): Observable<StatsResponse> {
    return this.http.get<StatsResponse>(`${this.baseUrl}/stats/summary`);
  }
}
