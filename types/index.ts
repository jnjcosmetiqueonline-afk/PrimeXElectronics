export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          phone: string | null;
          role: "customer" | "admin";
          is_suspended: boolean;
          dark_mode: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          phone?: string | null;
          role?: "customer" | "admin";
          is_suspended?: boolean;
          dark_mode?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          phone?: string | null;
          role?: "customer" | "admin";
          is_suspended?: boolean;
          dark_mode?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          image_url: string | null;
          parent_id: string | null;
          sort_order: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          image_url?: string | null;
          parent_id?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          image_url?: string | null;
          parent_id?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      brands: {
        Row: {
          id: string;
          name: string;
          slug: string;
          logo_url: string | null;
          description: string | null;
          website: string | null;
          is_featured: boolean;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          logo_url?: string | null;
          description?: string | null;
          website?: string | null;
          is_featured?: boolean;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          logo_url?: string | null;
          description?: string | null;
          website?: string | null;
          is_featured?: boolean;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      collections: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          banner_url: string | null;
          image_url: string | null;
          seo_title: string | null;
          seo_description: string | null;
          sort_order: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          banner_url?: string | null;
          image_url?: string | null;
          seo_title?: string | null;
          seo_description?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          banner_url?: string | null;
          image_url?: string | null;
          seo_title?: string | null;
          seo_description?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          short_description: string | null;
          price: number;
          sale_price: number | null;
          sku: string | null;
          barcode: string | null;
          stock: number;
          weight: number | null;
          dimensions: Json | null;
          category_id: string | null;
          brand_id: string | null;
          collection_id: string | null;
          thumbnail_url: string | null;
          images: string[];
          specifications: Json | null;
          features: string[];
          tags: string[];
          status: "draft" | "published" | "archived";
          is_featured: boolean;
          is_trending: boolean;
          is_new_arrival: boolean;
          is_top_rated: boolean;
          warranty: string | null;
          shipping_info: string | null;
          seo_title: string | null;
          seo_description: string | null;
          average_rating: number;
          review_count: number;
          sold_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          short_description?: string | null;
          price: number;
          sale_price?: number | null;
          sku?: string | null;
          barcode?: string | null;
          stock?: number;
          weight?: number | null;
          dimensions?: Json | null;
          category_id?: string | null;
          brand_id?: string | null;
          collection_id?: string | null;
          thumbnail_url?: string | null;
          images?: string[];
          specifications?: Json | null;
          features?: string[];
          tags?: string[];
          status?: "draft" | "published" | "archived";
          is_featured?: boolean;
          is_trending?: boolean;
          is_new_arrival?: boolean;
          is_top_rated?: boolean;
          warranty?: string | null;
          shipping_info?: string | null;
          seo_title?: string | null;
          seo_description?: string | null;
          average_rating?: number;
          review_count?: number;
          sold_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          short_description?: string | null;
          price?: number;
          sale_price?: number | null;
          sku?: string | null;
          barcode?: string | null;
          stock?: number;
          weight?: number | null;
          dimensions?: Json | null;
          category_id?: string | null;
          brand_id?: string | null;
          collection_id?: string | null;
          thumbnail_url?: string | null;
          images?: string[];
          specifications?: Json | null;
          features?: string[];
          tags?: string[];
          status?: "draft" | "published" | "archived";
          is_featured?: boolean;
          is_trending?: boolean;
          is_new_arrival?: boolean;
          is_top_rated?: boolean;
          warranty?: string | null;
          shipping_info?: string | null;
          seo_title?: string | null;
          seo_description?: string | null;
          average_rating?: number;
          review_count?: number;
          sold_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      reviews: {
        Row: {
          id: string;
          product_id: string;
          user_id: string | null;
          order_id: string | null;
          reviewer_name: string;
          reviewer_email: string | null;
          reviewer_avatar: string | null;
          rating: number;
          title: string | null;
          content: string;
          images: string[];
          is_verified_purchase: boolean;
          is_approved: boolean;
          is_hidden: boolean;
          likes_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          user_id?: string | null;
          order_id?: string | null;
          reviewer_name: string;
          reviewer_email?: string | null;
          reviewer_avatar?: string | null;
          rating: number;
          title?: string | null;
          content: string;
          images?: string[];
          is_verified_purchase?: boolean;
          is_approved?: boolean;
          is_hidden?: boolean;
          likes_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          user_id?: string | null;
          order_id?: string | null;
          reviewer_name?: string;
          reviewer_email?: string | null;
          reviewer_avatar?: string | null;
          rating?: number;
          title?: string | null;
          content?: string;
          images?: string[];
          is_verified_purchase?: boolean;
          is_approved?: boolean;
          is_hidden?: boolean;
          likes_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      review_likes: {
        Row: {
          id: string;
          review_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          review_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          review_id?: string;
          user_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      addresses: {
        Row: {
          id: string;
          user_id: string;
          type: "shipping" | "billing";
          is_default: boolean;
          first_name: string;
          last_name: string;
          company: string | null;
          address_line1: string;
          address_line2: string | null;
          city: string;
          state: string;
          postal_code: string;
          country: string;
          phone: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type?: "shipping" | "billing";
          is_default?: boolean;
          first_name: string;
          last_name: string;
          company?: string | null;
          address_line1: string;
          address_line2?: string | null;
          city: string;
          state: string;
          postal_code: string;
          country: string;
          phone?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: "shipping" | "billing";
          is_default?: boolean;
          first_name?: string;
          last_name?: string;
          company?: string | null;
          address_line1?: string;
          address_line2?: string | null;
          city?: string;
          state?: string;
          postal_code?: string;
          country?: string;
          phone?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          user_id: string | null;
          guest_email: string | null;
          status: "pending" | "paid" | "processing" | "packed" | "shipped" | "delivered" | "cancelled" | "refunded";
          payment_status: "pending" | "paid" | "failed" | "refunded";
          payment_method: string | null;
          subtotal: number;
          tax: number;
          shipping_cost: number;
          discount: number;
          total: number;
          coupon_code: string | null;
          shipping_address: Json;
          billing_address: Json;
          notes: string | null;
          tracking_number: string | null;
          shipped_at: string | null;
          delivered_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_number: string;
          user_id?: string | null;
          guest_email?: string | null;
          status?: "pending" | "paid" | "processing" | "packed" | "shipped" | "delivered" | "cancelled" | "refunded";
          payment_status?: "pending" | "paid" | "failed" | "refunded";
          payment_method?: string | null;
          subtotal: number;
          tax: number;
          shipping_cost: number;
          discount: number;
          total: number;
          coupon_code?: string | null;
          shipping_address: Json;
          billing_address: Json;
          notes?: string | null;
          tracking_number?: string | null;
          shipped_at?: string | null;
          delivered_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_number?: string;
          user_id?: string | null;
          guest_email?: string | null;
          status?: "pending" | "paid" | "processing" | "packed" | "shipped" | "delivered" | "cancelled" | "refunded";
          payment_status?: "pending" | "paid" | "failed" | "refunded";
          payment_method?: string | null;
          subtotal?: number;
          tax?: number;
          shipping_cost?: number;
          discount?: number;
          total?: number;
          coupon_code?: string | null;
          shipping_address?: Json;
          billing_address?: Json;
          notes?: string | null;
          tracking_number?: string | null;
          shipped_at?: string | null;
          delivered_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string;
          product_name: string;
          product_sku: string | null;
          product_image: string | null;
          quantity: number;
          unit_price: number;
          total_price: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id: string;
          product_name: string;
          product_sku?: string | null;
          product_image?: string | null;
          quantity: number;
          unit_price: number;
          total_price: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: string;
          product_name?: string;
          product_sku?: string | null;
          product_image?: string | null;
          quantity?: number;
          unit_price?: number;
          total_price?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      cart_items: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          quantity: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          product_id: string;
          quantity: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          product_id?: string;
          quantity?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      wishlist_items: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          product_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          product_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      coupons: {
        Row: {
          id: string;
          code: string;
          type: "percentage" | "fixed";
          value: number;
          min_order_amount: number | null;
          max_uses: number | null;
          used_count: number;
          is_active: boolean;
          expires_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          type: "percentage" | "fixed";
          value: number;
          min_order_amount?: number | null;
          max_uses?: number | null;
          used_count?: number;
          is_active?: boolean;
          expires_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          type?: "percentage" | "fixed";
          value?: number;
          min_order_amount?: number | null;
          max_uses?: number | null;
          used_count?: number;
          is_active?: boolean;
          expires_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      newsletter_subscribers: {
        Row: {
          id: string;
          email: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Brand = Database["public"]["Tables"]["brands"]["Row"];
export type Collection = Database["public"]["Tables"]["collections"]["Row"];
export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Review = Database["public"]["Tables"]["reviews"]["Row"];
export type Address = Database["public"]["Tables"]["addresses"]["Row"];
export type Order = Database["public"]["Tables"]["orders"]["Row"];
export type OrderItem = Database["public"]["Tables"]["order_items"]["Row"];
export type CartItem = Database["public"]["Tables"]["cart_items"]["Row"];
export type WishlistItem = Database["public"]["Tables"]["wishlist_items"]["Row"];
export type Coupon = Database["public"]["Tables"]["coupons"]["Row"];

export interface ProductWithDetails extends Product {
  category?: Category;
  brand?: Brand;
  collection?: Collection;
  reviews?: Review[];
}

export interface CartItemWithProduct extends CartItem {
  product: Product;
}

export interface OrderWithItems extends Order {
  items: OrderItem[];
  user?: Profile;
}

export interface ReviewWithProfile extends Review {
  profile?: Profile;
}

export interface FilterOptions {
  category?: string;
  brand?: string;
  collection?: string;
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  availability?: "in_stock" | "out_of_stock";
  sortBy?: "price_asc" | "price_desc" | "newest" | "rating" | "popular";
  search?: string;
  page?: number;
  limit?: number;
}
