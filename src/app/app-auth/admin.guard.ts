/**
 * ============================================================================
 * AdminGuard – Route Protection for Admin Users Only
 * ============================================================================
 *
 * This guard ensures that only users who belong to the **Admins** group in
 * Amazon Cognito can access certain routes within the application.
 *
 * • Blocks unauthorized access to admin-only pages
 * • Redirects regular users to the home page
 * • Redirects unauthenticated users to the login page
 *
 * Tech: Angular 18+, Standalone Routing Compatible, AWS Amplify Auth
 * ============================================================================
 */

import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { getCurrentUser, fetchAuthSession } from 'aws-amplify/auth';

@Injectable({
  providedIn: 'root',
})
export class AdminGuard implements CanActivate {
  // -----------------------------------------------------------------
  // DI (Dependency Injection)
  // -----------------------------------------------------------------
  constructor(private router: Router) {}

  // -----------------------------------------------------------------
  // UI Listeners (Route Activation Trigger)
  // -----------------------------------------------------------------
  /**
   * Determines if a route can be activated.
   * Runs every time a protected route is attempted.
   */
  async canActivate(): Promise<boolean> {
    try {
      // -----------------------------------------------------------------
      // Runtime State: Fetch Current User
      // -----------------------------------------------------------------
      // ❗ Throws an error if user is not signed in
      await getCurrentUser();

      // -----------------------------------------------------------------
      // Runtime State: Session & Token Data
      // -----------------------------------------------------------------
      // Retrieve ID token which contains Cognito user group membership
      const session = await fetchAuthSession();

      const groups =
        session.tokens?.idToken?.payload?.['cognito:groups'] || [];

      // -----------------------------------------------------------------
      // UI Handlers - User Access Validation
      // -----------------------------------------------------------------
      // Check if user belongs to the Admins group
      if (Array.isArray(groups) && groups.includes('Admins')) {
        return true; // ✅ User is admin → allow route access
      }

      // ❌ User is authenticated but NOT an admin → redirect to home
      this.router.navigate(['/']);
      return false;
    } catch (error) {
      // -----------------------------------------------------------------
      // UI Handlers - Redirect Unauthenticated Users
      // -----------------------------------------------------------------
      // ❌ If unauthenticated, redirect to login page
      this.router.navigate(['/login']);
      return false;
    }
  }
}

// End of File
