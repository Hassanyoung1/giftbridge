-- Seed data for GiftBridge development
-- Following development setup from rules/global/README.md

-- Insert sample vendors
INSERT INTO public.vendors (id, name, country, contact_info, adapter_type, is_active) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', 'Mock Vendor US', 'US', 
   '{"email": "contact@mockvendor.us", "phone": "+1-555-0123"}', 'mock', true),
  ('550e8400-e29b-41d4-a716-446655440002', 'Mock Vendor UK', 'UK', 
   '{"email": "contact@mockvendor.uk", "phone": "+44-20-7946-0958"}', 'mock', true);

-- Insert sample gifts
INSERT INTO public.gifts (id, name, description, price_ngn, country, vendor_id, stock, category, image_url) VALUES
  ('660e8400-e29b-41d4-a716-446655440001', 'Premium Flower Bouquet', 
   'Beautiful mixed flower bouquet with roses, lilies, and seasonal flowers', 
   15000, 'US', '550e8400-e29b-41d4-a716-446655440001', 50, 'Flowers & Plants',
   'https://images.unsplash.com/photo-1520763185298-1b434c919102?w=500'),
   
  ('660e8400-e29b-41d4-a716-446655440002', 'Gourmet Chocolate Box', 
   'Luxury assorted chocolates from premium chocolatiers', 
   12000, 'US', '550e8400-e29b-41d4-a716-446655440001', 30, 'Food & Beverages',
   'https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=500'),
   
  ('660e8400-e29b-41d4-a716-446655440003', 'Afternoon Tea Set', 
   'Traditional British afternoon tea for two with scones and pastries', 
   18000, 'UK', '550e8400-e29b-41d4-a716-446655440002', 25, 'Food & Beverages',
   'https://images.unsplash.com/photo-1567654374-0fd49b34a3b8?w=500'),
   
  ('660e8400-e29b-41d4-a716-446655440004', 'Designer Candle Set', 
   'Luxury scented candles with elegant glass holders', 
   8500, 'US', '550e8400-e29b-41d4-a716-446655440001', 40, 'Home & Garden',
   'https://images.unsplash.com/photo-1602874801006-ec7e8ba8a3c9?w=500'),
   
  ('660e8400-e29b-41d4-a716-446655440005', 'Artisan Coffee Collection', 
   'Premium coffee beans from top UK roasters', 
   11000, 'UK', '550e8400-e29b-41d4-a716-446655440002', 35, 'Food & Beverages',
   'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=500'),
   
  ('660e8400-e29b-41d4-a716-446655440006', 'Bluetooth Speaker', 
   'High-quality portable wireless speaker', 
   22000, 'US', '550e8400-e29b-41d4-a716-446655440001', 20, 'Electronics',
   'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500'),
   
  ('660e8400-e29b-41d4-a716-446655440007', 'Skincare Gift Set', 
   'Luxury skincare products with natural ingredients', 
   16500, 'UK', '550e8400-e29b-41d4-a716-446655440002', 28, 'Fashion & Beauty',
   'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=500'),
   
  ('660e8400-e29b-41d4-a716-446655440008', 'Gourmet Wine Selection', 
   'Curated selection of fine wines', 
   25000, 'US', '550e8400-e29b-41d4-a716-446655440001', 15, 'Food & Beverages',
   'https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=500');

-- Note: User data will be created through Supabase Auth when users register
-- Orders and payments will be created through the application flow

-- Create a test admin user function (for development only)
CREATE OR REPLACE FUNCTION create_test_admin_user(user_email TEXT, user_name TEXT)
RETURNS UUID AS $$
DECLARE
  new_user_id UUID;
BEGIN
  -- This function should only be used in development
  IF current_setting('app.environment', true) != 'development' THEN
    RAISE EXCEPTION 'This function can only be used in development environment';
  END IF;
  
  -- Generate a UUID for the test user
  new_user_id := uuid_generate_v4();
  
  -- Insert test user (in production, this would be handled by Supabase Auth)
  INSERT INTO public.users (id, name, email, role)
  VALUES (new_user_id, user_name, user_email, 'admin')
  ON CONFLICT (email) DO UPDATE SET
    name = EXCLUDED.name,
    role = EXCLUDED.role;
    
  RETURN new_user_id;
END;
$$ LANGUAGE plpgsql;

-- Example usage (uncomment for development):
-- SELECT create_test_admin_user('admin@giftbridge.com', 'Test Admin');
