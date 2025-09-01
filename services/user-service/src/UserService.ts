import { DatabaseService, UserRepository } from '@2dots1line/database';
import type { users as User } from '@2dots1line/database';
import type { TUserPreferences } from '@2dots1line/shared-types';

/**
 * UserService - Pure business logic for user operations
 * V11.0 Headless Service - No HTTP dependencies
 */
export class UserService {
  private userRepository: UserRepository;

  constructor(databaseService: DatabaseService) {
    this.userRepository = new UserRepository(databaseService);
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: string): Promise<User | null> {
    return this.userRepository.findById(userId);
  }

  /**
   * Get user by email
   */
  async getUserByEmail(email: string): Promise<User | null> {
    return this.userRepository.findByEmail(email);
  }

  /**
   * Create a new user
   */
  async createUser(userData: {
    email: string;
    name?: string;
    profileImageUrl?: string;
    preferences?: any;
  }): Promise<User> {
    return this.userRepository.create({
      email: userData.email,
      name: userData.name,
      profile_picture_url: userData.profileImageUrl,
      preferences: userData.preferences,
    });
  }

  /**
   * Update user profile
   */
  async updateUser(userId: string, updates: {
    name?: string;
    profileImageUrl?: string;
    preferences?: any;
  }): Promise<User> {
    const updateData: any = {};
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.profileImageUrl !== undefined) updateData.profile_picture_url = updates.profileImageUrl;
    if (updates.preferences !== undefined) updateData.preferences = updates.preferences;

    return this.userRepository.update(userId, updateData);
  }

  /**
   * Get user notification preferences
   */
  async getNotificationPreferences(userId: string): Promise<TUserPreferences['notifications'] | null> {
    const user = await this.userRepository.findById(userId);
    if (!user || !user.preferences) {
      return null;
    }
    
    const preferences = user.preferences as TUserPreferences;
    return preferences.notifications || null;
  }

  /**
   * Update user notification preferences
   */
  async updateNotificationPreferences(
    userId: string, 
    notificationPreferences: TUserPreferences['notifications']
  ): Promise<User> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error(`User with ID ${userId} not found`);
    }

    const currentPreferences = (user.preferences as TUserPreferences) || {};
    const updatedPreferences: TUserPreferences = {
      ...currentPreferences,
      notifications: notificationPreferences
    };

    return this.userRepository.update(userId, {
      preferences: updatedPreferences
    });
  }

  /**
   * Check if user wants to receive a specific notification type
   */
  async shouldReceiveNotification(
    userId: string, 
    notificationType: 'new_card_available' | 'graph_projection_updated' | 'new_star_generated' | 'proactive_insights'
  ): Promise<boolean> {
    const preferences = await this.getNotificationPreferences(userId);
    
    // Default to true if no preferences are set
    if (!preferences) {
      return true;
    }
  
    // Check if notifications are globally disabled
    if (preferences.enabled === false) {
      return false;
    }
  
    // Check specific notification type preference
    const typePreferences = preferences.types;
    if (!typePreferences) {
      return true; // Default to enabled if no type preferences
    }
  
    // Return the specific preference, defaulting to true if not set
    return typePreferences[notificationType] !== false;
  }

  /**
   * Delete user and all associated data
   */
  async deleteUser(userId: string): Promise<void> {
    await this.userRepository.delete(userId);
  }

  /**
   * Check if user exists
   */
  async userExists(userId: string): Promise<boolean> {
    const user = await this.userRepository.findById(userId);
    return user !== null;
  }
}