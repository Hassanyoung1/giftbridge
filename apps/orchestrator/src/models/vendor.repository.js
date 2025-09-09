import { BaseRepository } from './base.repository.js';

export class VendorRepository extends BaseRepository {
  constructor(dbClient) {
    super('vendors', dbClient);
  }

  async findActiveVendors() {
    return this.findAll({ is_active: true });
  }

  async findByCountry(country, options = {}) {
    return this.findAll({ country, is_active: true }, options);
  }

  async findByAdapterType(adapterType, options = {}) {
    return this.findAll({ adapter_type: adapterType, is_active: true }, options);
  }

  async activate(vendorId) {
    return this.update(vendorId, { is_active: true });
  }

  async deactivate(vendorId) {
    return this.update(vendorId, { is_active: false });
  }

  async updateConfig(vendorId, config) {
    return this.update(vendorId, { config });
  }

  async getVendorStats(vendorId) {
    // TODO: Implement vendor statistics (orders, revenue, etc.)
    const { data, error } = await this.db
      .from('orders')
      .select('status, count(*)')
      .eq('vendor_id', vendorId)
      .group('status');

    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }

    return data || [];
  }
}
