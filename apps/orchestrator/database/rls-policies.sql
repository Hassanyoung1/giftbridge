-- Row Level Security (RLS) Policies for GiftBridge
-- Following security requirements from rules/security.md

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_events ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view their own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Service role can manage all users" ON public.users
  FOR ALL USING (auth.role() = 'service_role');

-- Gifts policies (public read access)
CREATE POLICY "Anyone can view active gifts" ON public.gifts
  FOR SELECT USING (is_active = true);

CREATE POLICY "Service role can manage gifts" ON public.gifts
  FOR ALL USING (auth.role() = 'service_role');

-- Vendors policies (admin/service only)
CREATE POLICY "Service role can manage vendors" ON public.vendors
  FOR ALL USING (auth.role() = 'service_role');

-- Orders policies
CREATE POLICY "Users can view their own orders" ON public.orders
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create orders" ON public.orders
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own pending orders" ON public.orders
  FOR UPDATE USING (
    auth.uid() = user_id AND 
    status IN ('pending', 'paid')
  );

CREATE POLICY "Service role can manage all orders" ON public.orders
  FOR ALL USING (auth.role() = 'service_role');

-- Payments policies
CREATE POLICY "Users can view payments for their orders" ON public.payments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders 
      WHERE orders.id = payments.order_id 
      AND orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Service role can manage all payments" ON public.payments
  FOR ALL USING (auth.role() = 'service_role');

-- Order events policies (audit trail)
CREATE POLICY "Users can view events for their orders" ON public.order_events
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders 
      WHERE orders.id = order_events.order_id 
      AND orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Service role can manage all order events" ON public.order_events
  FOR ALL USING (auth.role() = 'service_role');

-- Create a function to check admin role
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.users 
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Admin policies for sensitive operations
CREATE POLICY "Admins can view all orders" ON public.orders
  FOR SELECT USING (is_admin());

CREATE POLICY "Admins can update order status" ON public.orders
  FOR UPDATE USING (is_admin());

-- Security functions for the application
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
BEGIN
  RETURN (
    SELECT role FROM public.users 
    WHERE id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT SELECT ON public.gifts TO anon;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role, authenticated;
