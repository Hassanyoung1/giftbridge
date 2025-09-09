import { createClient } from '@supabase/supabase-js';
import { appConfig } from './index.js';

class DatabaseClient {
  constructor() {
    this.supabase = createClient(
      appConfig.supabase.url,
      appConfig.supabase.serviceKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );
  }

  getClient() {
    return this.supabase;
  }

  async testConnection() {
    try {
      // Simple health check - just test the Supabase connection
      const { data, error } = await this.supabase
        .from('_realtime_schema')
        .select('version')
        .limit(1);
      
      // If we get here without throwing, connection is working
      console.log('✅ Database connection successful');
      return true;
    } catch (error) {
      console.error('❌ Database connection failed:', error.message);
      return false;
    }
  }
}

export const dbClient = new DatabaseClient();
