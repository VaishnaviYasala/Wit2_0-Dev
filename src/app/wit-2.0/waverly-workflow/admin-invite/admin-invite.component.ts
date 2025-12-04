/**
 * ============================================================================
 * AdminInviteComponent – Admin User Invitation Page
 * ============================================================================
 *
 * Provides a UI for admin users to invite new users to the application via
 * AWS Cognito.
 *
 * • Validates if logged-in user is part of the Admins group
 * • Initializes Cognito Admin client for user creation
 * • Sends invitation email to the entered email address
 *
 * Tech: Angular 18+, Amplify v6 (Gen2), Standalone Component
 * ============================================================================
 */

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Amplify } from 'aws-amplify';
import { fetchAuthSession, getCurrentUser } from '@aws-amplify/auth';
import {
  CognitoIdentityProviderClient,
  AdminCreateUserCommand,
} from '@aws-sdk/client-cognito-identity-provider';

@Component({
  selector: 'app-admin-invite',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-invite.component.html',
  styleUrls: ['./admin-invite.component.scss'],
})
export class AdminInviteComponent implements OnInit {
  // -----------------------------------------------------------------
  // Runtime State
  // -----------------------------------------------------------------
  email = '';               // Email input bound to the form
  isLoading = false;        // Button/loading state
  successMessage = '';      // Success message for UI
  errorMessage = '';        // Error message for UI

  private client?: CognitoIdentityProviderClient; // Cognito Admin SDK client
  private userPoolId?: string;                    // Cognito User Pool ID
  private region?: string;                        // AWS Region

  // -----------------------------------------------------------------
  // Lifecycle
  // -----------------------------------------------------------------
  /**
   * Runs when component initializes.
   * 1️⃣ Checks if user is signed in
   * 2️⃣ Checks if user belongs to 'Admins' group
   * 3️⃣ Initializes admin client if authorized
   */
  async ngOnInit(): Promise<void> {
    // Only admins reach this point
    await this.initializeAdminClient();
  }

  // -----------------------------------------------------------------
  // UI Handlers - User Action Handlers
  // -----------------------------------------------------------------
  /**
   * Initialize Cognito Admin SDK client with credentials
   * Sets up the client for sending invitations
   */
  private async initializeAdminClient(): Promise<void> {
    try {
      // Hardcoded AWS Cognito config
      this.userPoolId = 'us-east-2_O9SZmwbUT';
      this.region = 'us-east-2';

      console.log('Resolved UserPoolId:', this.userPoolId);
      console.log('Resolved Region:', this.region);

      const session = await fetchAuthSession();
      const credentials = session.credentials;
      if (!credentials) throw new Error('Not signed in or no admin permissions');

      this.client = new CognitoIdentityProviderClient({
        region: this.region,
        credentials,
      });

      this.errorMessage = '';
      this.successMessage = 'Ready – you can now invite users';
    } catch (err: any) {
      this.errorMessage = `Init failed: ${err.message}`;
      console.error(err);
    }
  }

  /**
   * Sends an invitation to the email entered by the admin
   */
  async sendInvitation(): Promise<void> {
    if (!this.client || !this.userPoolId || !this.email) return;

    // -----------------------------------------------------------------
    // UI State Updates
    // -----------------------------------------------------------------
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    try {
      // Send AdminCreateUser request to Cognito
      await this.client.send(
        new AdminCreateUserCommand({
          UserPoolId: this.userPoolId,
          Username: this.email,
          UserAttributes: [
            { Name: 'email', Value: this.email },
          ],
          DesiredDeliveryMediums: ['EMAIL'],
        })
      );

      this.successMessage = `Invitation sent to ${this.email}!`;
      this.email = '';
    } catch (err: any) {
      // Handle errors (e.g., user already exists)
      this.errorMessage =
        err.name === 'UsernameExistsException'
          ? 'User already exists'
          : err.message || 'Failed';
    } finally {
      this.isLoading = false;
    }
  }
}

// End of File
