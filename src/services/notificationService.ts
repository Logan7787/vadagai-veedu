import { supabase } from '../lib/supabase';

export type NotificationType = 'rent_drop' | 'new_match' | 'system' | 'payment_success' | 'payment_failed' | 'welcome';

export interface Notification {
    id: string;
    user_id: string;
    type: NotificationType;
    title: string;
    content: string;
    is_read: boolean;
    created_at: string;
}

export const notificationService = {
    async getNotifications(userId: string) {
        const { data, error } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data as Notification[];
    },

    async createNotification(
        userId: string,
        type: NotificationType,
        title: string,
        content: string
    ) {
        const { data, error } = await supabase
            .from('notifications')
            .insert({
                user_id: userId,
                type,
                title,
                content,
                is_read: false
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating notification:', error);
            return null;
        }
        return data as Notification;
    },

    async markAsRead(id: string) {
        const { error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('id', id);

        if (error) throw error;
    },

    async markAllAsRead(userId: string) {
        const { error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('user_id', userId);

        if (error) throw error;
    },

    async deleteNotification(id: string) {
        const { error } = await supabase
            .from('notifications')
            .delete()
            .eq('id', id);

        if (error) throw error;
    },

    async getUnreadCount(userId: string) {
        const { count, error } = await supabase
            .from('notifications')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('is_read', false);

        if (error) return 0;
        return count || 0;
    }
};
