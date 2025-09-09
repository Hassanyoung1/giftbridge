import { BaseRepository } from './base.repository.js';

export class GiftRepository extends BaseRepository {
  constructor(dbClient) {
    super('gifts', dbClient);
  }

  async findByCountry(country, options = {}) {
    return this.findAll({ country }, options);
  }

  async findByVendor(vendorId, options = {}) {
    return this.findAll({ vendor_id: vendorId }, options);
  }

  async findInStock(options = {}) {
    const { data, error } = await this.db
      .from(this.tableName)
      .select('*')
      .gt('stock', 0)
      .limit(options.limit || 50);

    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }

    return data || [];
  }

  async updateStock(giftId, quantity) {
    const { data, error } = await this.db
      .from(this.tableName)
      .update({ stock: quantity })
      .eq('id', giftId)
      .select()
      .single();

    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }

    return data;
  }

  async decrementStock(giftId, quantity = 1) {
    const { data, error } = await this.db.rpc('decrement_gift_stock', {
      gift_id: giftId,
      decrement_by: quantity
    });

    if (error) {
      throw new Error(`Stock update failed: ${error.message}`);
    }

    return data;
  }

  async searchGifts(searchTerm, filters = {}, options = {}) {
    let query = this.db
      .from(this.tableName)
      .select('*')
      .or(`name.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`);

    // Apply filters
    if (filters.country) {
      query = query.eq('country', filters.country);
    }

    if (filters.minPrice) {
      query = query.gte('price_ngn', filters.minPrice);
    }

    if (filters.maxPrice) {
      query = query.lte('price_ngn', filters.maxPrice);
    }

    if (options.limit) {
      query = query.limit(options.limit);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }

    return data || [];
  }
}
