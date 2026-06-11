-- SUPABASE DATABASE SCHEMA CONFIGURATION
-- Paste this script into your Supabase Dashboard SQL Editor

-- -------------------------------------------------------------
-- 1. Create Profiles Table
-- -------------------------------------------------------------
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  name TEXT,
  brand_name TEXT,
  wa_number TEXT,
  logo_url TEXT,
  bank_name TEXT,
  bank_account TEXT,
  bank_beneficiary TEXT
);

-- Enable Row Level Security (RLS) on Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Users can view own profile" 
  ON public.profiles FOR SELECT 
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
  ON public.profiles FOR UPDATE 
  USING (auth.uid() = id);

-- -------------------------------------------------------------
-- 2. Create Invoices Table
-- -------------------------------------------------------------
CREATE TABLE public.invoices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  invoice_number TEXT NOT NULL,
  client_name TEXT NOT NULL,
  date DATE NOT NULL,
  total NUMERIC NOT NULL,
  is_paid BOOLEAN DEFAULT false NOT NULL,
  data_json JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE (user_id, invoice_number)
);

-- Enable Row Level Security (RLS) on Invoices
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

-- Invoices Policies
CREATE POLICY "Users can view own invoices" 
  ON public.invoices FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own invoices" 
  ON public.invoices FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own invoices" 
  ON public.invoices FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own invoices" 
  ON public.invoices FOR DELETE 
  USING (auth.uid() = user_id);

-- -------------------------------------------------------------
-- 3. Trigger to Auto-Create Profile on Signup
-- -------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, brand_name, wa_number, logo_url, bank_name, bank_account, bank_beneficiary)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'name', ''),
    '',
    '',
    '',
    '',
    '',
    ''
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger execution
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
