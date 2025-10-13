/**
 * Recurrence Service
 * Handles recurring task logic and instance generation
 */

import type { CreateTaskInput, RecurrencePattern, Task } from '@/types';
import * as TaskService from '../database/taskService';

export class RecurrenceService {
  /**
   * @param templateTask The template task with recurrence pattern
   * @returns Array of created task instances
   * 
   * Generation rules:
   * - daily: Generate for current month
   * - weekly: Generate for current month  
   * - monthly: Generate for current year
   * 
   * @param templateTask The template task with recurrence pattern
   * @returns Array of created task instances
   */
  static async generateInstances(templateTask: Task): Promise<Task[]> {
    const instances: Task[] = [];
    const pattern = templateTask.recurrencePattern;
    
    if (!pattern || !templateTask.isRecurring) {
      return [];
    }
    
    // Start from the task's start date (UTC)
    let currentDate = new Date(templateTask.startDate + 'T00:00:00Z');
    const now = new Date();
    
    // Determine end date and max instances based on frequency
    let endDate: Date;
    let maxInstances: number;
    
    switch (pattern.frequency) {
      case 'daily':
        // Generate for current month
        endDate = new Date(now.getUTCFullYear(), now.getUTCMonth() + 1, 0);
        maxInstances = 31;
        break;
      case 'weekly':
        // Generate for current month
        endDate = new Date(now.getUTCFullYear(), now.getUTCMonth() + 1, 0);
        maxInstances = 5; // ~4-5 weeks per month
        break;
      case 'monthly':
        // Generate for current year
        endDate = new Date(now.getUTCFullYear(), 11, 31); // Dec 31 of current year
        maxInstances = 12;
        break;
        // Generate for next 5 years
        endDate = new Date(now.getUTCFullYear() + 5, 11, 31);
        maxInstances = 60; // 5 years * 12 months/year
        break;
      default:
        // Fallback
        endDate = new Date(now);
        endDate.setUTCDate(endDate.getUTCDate() + 30);
        maxInstances = 30;
    }
    
    let count = 0;
    
    while (currentDate <= endDate && count < maxInstances) {
      if (count > 0) {
        const instance: CreateTaskInput = {
          title: templateTask.title,
          description: templateTask.description,
          startDate: this.formatUTCDate(currentDate), // Already in UTC
          startTime: templateTask.startTime,
          priority: templateTask.priority,
          status: 'todo',
          categoryId: templateTask.categoryId,
          parentTaskId: templateTask.id, // Link to template
          isRecurring: false, // Instances are not recurring themselves
          recurrencePattern: null,
          notificationId: null,
          notificationIds: [],
        };
        
        try {
          const created = await TaskService.createTask(instance);
          instances.push(created);
        } catch (error) {
          console.error('Failed to create recurring instance:', error);
        }
      }
      
      // Calculate next occurrence
      currentDate = this.getNextOccurrence(currentDate, pattern);
      count++;
      
      // Check if we've reached the end date specified in pattern
      if (pattern.endDate) {
        const patternEndDate = new Date(pattern.endDate + 'T00:00:00Z');
        if (currentDate > patternEndDate) break;
      }
    }
    
    console.log(`Generated ${instances.length} instances for recurring task: ${templateTask.title}`);
    return instances;
  }
  
  /**
   * Calculate the next occurrence date based on recurrence pattern
   */
  private static getNextOccurrence(
    current: Date,
    pattern: RecurrencePattern
  ): Date {
    const next = new Date(current);
    
    switch (pattern.frequency) {
      case 'daily':
        next.setUTCDate(next.getUTCDate() + pattern.interval);
        break;
        
      case 'weekly':
        next.setUTCDate(next.getUTCDate() + (7 * pattern.interval));
        break;
        
      case 'monthly':
        next.setUTCMonth(next.getUTCMonth() + pattern.interval);
        break;
        
      case 'yearly':
        next.setUTCFullYear(next.getUTCFullYear() + pattern.interval);
        break;
        
      case 'custom':
        // For custom patterns, default to daily
        next.setUTCDate(next.getUTCDate() + pattern.interval);
        break;
    }
    
    return next;
  }
  
  /**
   * Format a Date object to UTC YYYY-MM-DD string
   */
  private static formatUTCDate(date: Date): string {
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  
  /**
   * Handle completion of a recurring task instance
   * Generates more instances if needed
   */
  static async onInstanceCompleted(taskId: string): Promise<void> {
    try {
      const task = await TaskService.getTaskById(taskId);
      if (!task || !task.parentTaskId) return;
      
      // Get the template task
      const template = await TaskService.getTaskById(task.parentTaskId);
      if (!template || !template.isRecurring) return;
      
      // Check how many future instances exist
      const futureInstances = await TaskService.getAllTasks({
        parentTaskId: template.id,
        status: ['todo', 'in_progress'],
      });
      
      // If less than 5 instances remaining, generate more
      if (futureInstances.length < 5) {
        console.log('Generating more recurring instances...');
        await this.generateInstances(template);
      }
    } catch (error) {
      console.error('Error in onInstanceCompleted:', error);
    }
  }
  
  /**
   * Delete all instances of a recurring task
   * Useful when deleting the template or stopping recurrence
   */
  static async deleteAllInstances(templateTaskId: string): Promise<void> {
    try {
      const instances = await TaskService.getAllTasks({
        parentTaskId: templateTaskId,
      });
      
      for (const instance of instances) {
        await TaskService.deleteTask(instance.id);
      }
    } catch (error) {
      console.error('Error deleting recurring instances:', error);
      throw error;
    }
  }
  
  /**
   * Get all future instances of a recurring task
   */
  static async getFutureInstances(templateTaskId: string): Promise<Task[]> {
    try {
      const instances = await TaskService.getAllTasks({
        parentTaskId: templateTaskId,
        status: ['todo', 'in_progress'],
      });
      
      return instances;
    } catch (error) {
      console.error('Error getting future instances:', error);
      return [];
    }
  }
}
