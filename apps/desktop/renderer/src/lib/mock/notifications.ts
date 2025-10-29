export type NotificationType = 'info' | 'warning' | 'error' | 'success';
export type NotificationSeverity = 'low' | 'medium' | 'high';

export interface Notification {
	id: string;
	type: NotificationType;
	severity: NotificationSeverity;
	title: string;
	message: string;
	timestamp: string; // ISO
	read: boolean;
	actionUrl?: string;
}

export const NOTIFICATIONS: Notification[] = [
	{ id: 'n1', type: 'warning', severity: 'high', title: 'Equipment Calibration Due', message: 'Centrifuge CF-7 calibration expires in 3 days', timestamp: '2025-10-28T09:00:00Z', read: false, actionUrl: '/equipment/e3' },
	{ id: 'n2', type: 'error', severity: 'high', title: 'OOS Result Flagged', message: 'Sample S-1081 failed specification limits', timestamp: '2025-10-28T08:30:00Z', read: false, actionUrl: '/results' },
	{ id: 'n3', type: 'info', severity: 'medium', title: 'New Sample Received', message: 'Sample S-1099 has been received and logged', timestamp: '2025-10-28T07:45:00Z', read: true, actionUrl: '/samples/s-1099' },
	{ id: 'n4', type: 'success', severity: 'low', title: 'Report Generated', message: 'Monthly quality report has been completed', timestamp: '2025-10-27T16:20:00Z', read: true, actionUrl: '/reports/history' },
	{ id: 'n5', type: 'warning', severity: 'medium', title: 'Low Inventory Alert', message: 'Sodium Chloride stock is below minimum level', timestamp: '2025-10-27T14:15:00Z', read: false, actionUrl: '/inventory' },
	{ id: 'n6', type: 'info', severity: 'low', title: 'System Maintenance', message: 'Scheduled maintenance completed successfully', timestamp: '2025-10-27T12:00:00Z', read: true },
	{ id: 'n7', type: 'error', severity: 'high', title: 'Equipment Failure', message: 'pH Meter PHM-1 requires immediate attention', timestamp: '2025-10-27T10:30:00Z', read: false, actionUrl: '/equipment/e3' },
	{ id: 'n8', type: 'success', severity: 'low', title: 'Backup Completed', message: 'Daily backup completed successfully', timestamp: '2025-10-27T06:00:00Z', read: true },
	{ id: 'n9', type: 'warning', severity: 'medium', title: 'User Access Expired', message: 'Alex Kim\'s access will expire in 7 days', timestamp: '2025-10-26T15:45:00Z', read: true, actionUrl: '/admin/users' },
	{ id: 'n10', type: 'info', severity: 'low', title: 'New Method Published', message: 'Method M-Protein v2 has been published', timestamp: '2025-10-26T11:20:00Z', read: true, actionUrl: '/methods' },
];

export function getNotificationIcon(type: NotificationType) {
	switch (type) {
		case 'info': return 'ℹ️';
		case 'warning': return '⚠️';
		case 'error': return '❌';
		case 'success': return '✅';
		default: return 'ℹ️';
	}
}
