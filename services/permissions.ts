import type { StaffMember, PermissionAction, Permissions } from '../types';

// This map links the abstract action to the concrete permission key on the user object.
const permissionsMap: Record<PermissionAction, keyof Permissions> = {
    viewDashboard: 'dashboard',
    viewTables: 'tables',
    viewMenu: 'menu',
    viewInventory: 'inventory',
    viewReports: 'reports',
    viewSettings: 'settings',
    viewStaff: 'staff',
    viewCustomers: 'customers',
    viewExpenses: 'expenses',
};

/**
 * A centralized service for handling all permission checks.
 */
const permissionsService = {
    /**
     * Checks if a user has permission to perform a specific action.
     * @param user The logged-in staff member, or null if no one is logged in.
     * @param action The action to check permission for.
     * @returns True if the user has permission, false otherwise.
     */
    can(user: StaffMember | null, action: PermissionAction): boolean {
        if (!user) {
            return false;
        }
        
        const permissionKey = permissionsMap[action];
        if (!permissionKey) {
            // Default to deny if an unknown action is provided.
            console.warn(`Unknown permission action: ${action}`);
            return false;
        }

        return user.permissions[permissionKey] || false;
    }
};

export default permissionsService;
