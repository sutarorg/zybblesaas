/**
 * Row types for every table in `db/migrations`.
 *
 * This is what `supabase gen types typescript --project-ref … > database.types.ts`
 * emits. Written by hand against the migrations because the database does
 * not exist in this build; when it does, regenerate this file from the
 * live schema and the two will be guaranteed identical.
 *
 * Passing it to `createClient<Database>()` is what makes every query
 * type-safe: a typo in a column name becomes a compile error instead of a
 * runtime `column not found`, and a row's fields are typed rather than
 * `never`.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          avatar_url: string | null;
          status: "active" | "suspended" | "pending_verification" | "deactivated";
          email: string;
          email_confirmed_at: string | null;
          created_at: string;
          updated_at: string;
          last_seen_at: string | null;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          status?: Database["public"]["Tables"]["profiles"]["Row"]["status"];
          email: string;
          email_confirmed_at?: string | null;
          created_at?: string;
          updated_at?: string;
          last_seen_at?: string | null;
        };
        Update: Partial<
          Database["public"]["Tables"]["profiles"]["Insert"]
        >;
        Relationships: [];
      };

      admin_roles: {
        Row: {
          id: string;
          user_id: string;
          role: "user" | "admin" | "super_admin";
          operational_role: "owner" | "finance" | "support" | "content" | "auditor" | null;
          is_active: boolean;
          granted_by: string | null;
          granted_at: string;
          revoked_by: string | null;
          revoked_at: string | null;
          reason: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          role?: Database["public"]["Tables"]["admin_roles"]["Row"]["role"];
          operational_role?: Database["public"]["Tables"]["admin_roles"]["Row"]["operational_role"];
          is_active?: boolean;
          granted_by?: string | null;
          granted_at?: string;
          revoked_by?: string | null;
          revoked_at?: string | null;
          reason?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["admin_roles"]["Insert"]>;
        Relationships: [];
      };

      credit_accounts: {
        Row: {
          user_id: string;
          available: number;
          reserved: number;
          lifetime_purchased: number;
          lifetime_spent: number;
          lifetime_promoted: number;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          available?: number;
          reserved?: number;
          lifetime_purchased?: number;
          lifetime_spent?: number;
          lifetime_promoted?: number;
          updated_at?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["credit_accounts"]["Insert"]
        >;
        Relationships: [];
      };

      projects: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["projects"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "projects_user_id_fkey",
            columns: ['user_id'],
            isOneToOne: false,
            referencedRelation: "auth.users",
            referencedColumns: ['id'],
          },
        ];
      };

      source_videos: {
        Row: {
          id: string;
          user_id: string;
          project_id: string;
          original_filename: string;
          /** Null for a linked source, whose type is not known until it is fetched. */
          mime_type: string | null;
          /** Null for a linked source, whose size is not known until it is fetched. */
          size_bytes: number | null;
          duration_seconds: number | null;
          /** Null for a linked source, which is never stored here. */
          r2_object_key: string | null;
          r2_bucket: string | null;
          source_type: "upload" | "url";
          source_url: string | null;
          upload_status:
            | "pending"
            | "uploading"
            | "complete"
            | "failed"
            | "abandoned";
          multipart_upload_id: string | null;
          probe_width: number | null;
          probe_height: number | null;
          probe_frame_rate: number | null;
          probe_bitrate_bps: number | null;
          probe_codec: string | null;
          probed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id: string;
          original_filename: string;
          mime_type?: string | null;
          size_bytes?: number | null;
          duration_seconds?: number | null;
          r2_object_key?: string | null;
          r2_bucket?: string | null;
          source_type?: Database["public"]["Tables"]["source_videos"]["Row"]["source_type"];
          source_url?: string | null;
          upload_status?: Database["public"]["Tables"]["source_videos"]["Row"]["upload_status"];
          multipart_upload_id?: string | null;
          probe_width?: number | null;
          probe_height?: number | null;
          probe_frame_rate?: number | null;
          probe_bitrate_bps?: number | null;
          probe_codec?: string | null;
          probed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["source_videos"]["Insert"]
        >;
        Relationships: [
          {
            foreignKeyName: "source_videos_project_id_fkey",
            columns: ['project_id'],
            isOneToOne: false,
            referencedRelation: "projects",
            referencedColumns: ['id'],
          },
        ];
      };

      generations: {
        Row: {
          id: string;
          user_id: string;
          project_id: string;
          source_video_id: string;
          provider_job_id: string | null;
          /** The earlier job whose video this one re-clips, for a follow-up. */
          from_generation_id: string | null;
          /** The provider job id sent as `from_job`. Never taken from a request. */
          from_provider_job_id: string | null;
          idempotency_key: string;
          status:
            | "pending"
            | "queued"
            | "processing"
            | "copying"
            | "completed"
            | "failed"
            | "cancelled";
          provider_stage: string | null;
          provider_metadata: Json;
          params: Json;
          source_duration_seconds: number | null;
          provider_error_code: string | null;
          provider_error_message: string | null;
          pricing_basis: "source_minutes" | "clip_minutes" | null;
          pricing_reason: string | null;
          billable_units: number | null;
          provider_cost_usd: number | null;
          credits_reserved: number;
          credits_settled: number | null;
          financially_settled: boolean;
          needs_reconciliation: boolean;
          output_copy_status: "pending" | "copying" | "complete" | "failed";
          clip_count: number;
          created_at: string;
          updated_at: string;
          submitted_at: string | null;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id: string;
          source_video_id: string;
          provider_job_id?: string | null;
          from_generation_id?: string | null;
          from_provider_job_id?: string | null;
          idempotency_key: string;
          status?: Database["public"]["Tables"]["generations"]["Row"]["status"];
          provider_stage?: string | null;
          provider_metadata?: Json;
          params: Json;
          source_duration_seconds?: number | null;
          provider_error_code?: string | null;
          provider_error_message?: string | null;
          pricing_basis?:
            | Database["public"]["Tables"]["generations"]["Row"]["pricing_basis"]
            | null;
          pricing_reason?: string | null;
          billable_units?: number | null;
          provider_cost_usd?: number | null;
          credits_reserved?: number;
          credits_settled?: number | null;
          financially_settled?: boolean;
          needs_reconciliation?: boolean;
          output_copy_status?: Database["public"]["Tables"]["generations"]["Row"]["output_copy_status"];
          clip_count?: number;
          created_at?: string;
          updated_at?: string;
          submitted_at?: string | null;
          completed_at?: string | null;
        };
        Update: Partial<
          Database["public"]["Tables"]["generations"]["Insert"]
        >;
        Relationships: [
          {
            foreignKeyName: "generations_project_id_fkey",
            columns: ['project_id'],
            isOneToOne: false,
            referencedRelation: "projects",
            referencedColumns: ['id'],
          },
          {
            foreignKeyName: "generations_source_video_id_fkey",
            columns: ['source_video_id'],
            isOneToOne: false,
            referencedRelation: "source_videos",
            referencedColumns: ['id'],
          },
          {
            foreignKeyName: "generations_user_id_fkey",
            columns: ['user_id'],
            isOneToOne: false,
            referencedRelation: "auth.users",
            referencedColumns: ['id'],
          },
        ];
      };

      clips: {
        Row: {
          id: string;
          user_id: string;
          generation_id: string;
          project_id: string;
          provider_clip_id: string | null;
          rank: number | null;
          score: number | null;
          score_reason: string | null;
          title: string | null;
          post_caption: string | null;
          transcript: string | null;
          start_seconds: number | null;
          end_seconds: number | null;
          duration_seconds: number | null;
          aspect: string;
          provider_metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          generation_id: string;
          project_id: string;
          provider_clip_id?: string | null;
          rank?: number | null;
          score?: number | null;
          score_reason?: string | null;
          title?: string | null;
          post_caption?: string | null;
          transcript?: string | null;
          start_seconds?: number | null;
          end_seconds?: number | null;
          duration_seconds?: number | null;
          aspect: string;
          provider_metadata?: Json;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["clips"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "clips_generation_id_fkey",
            columns: ['generation_id'],
            isOneToOne: false,
            referencedRelation: "generations",
            referencedColumns: ['id'],
          },
          {
            foreignKeyName: "clips_project_id_fkey",
            columns: ['project_id'],
            isOneToOne: false,
            referencedRelation: "projects",
            referencedColumns: ['id'],
          },
        ];
      };

      clip_assets: {
        Row: {
          id: string;
          clip_id: string;
          user_id: string;
          kind: "video" | "poster" | "srt" | "vtt";
          r2_object_key: string;
          r2_bucket: string;
          mime_type: string;
          size_bytes: number | null;
          checksum: string | null;
          copy_status: "pending" | "copied" | "failed";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          clip_id: string;
          user_id: string;
          kind: Database["public"]["Tables"]["clip_assets"]["Row"]["kind"];
          r2_object_key: string;
          r2_bucket: string;
          mime_type: string;
          size_bytes?: number | null;
          checksum?: string | null;
          copy_status?: Database["public"]["Tables"]["clip_assets"]["Row"]["copy_status"];
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["clip_assets"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "clip_assets_clip_id_fkey",
            columns: ['clip_id'],
            isOneToOne: false,
            referencedRelation: "clips",
            referencedColumns: ['id'],
          },
        ];
      };

      credit_ledger: {
        Row: {
          id: string;
          user_id: string;
          kind:
            | "purchase"
            | "promotional_grant"
            | "reservation"
            | "settlement"
            | "release"
            | "refund"
            | "adjustment";
          amount: number;
          balance_after: number;
          description: string;
          reason: string | null;
          actor_id: string | null;
          actor_role: string | null;
          generation_id: string | null;
          checkout_order_id: string | null;
          idempotency_key: string | null;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          kind: Database["public"]["Tables"]["credit_ledger"]["Row"]["kind"];
          amount: number;
          balance_after: number;
          description: string;
          reason?: string | null;
          actor_id?: string | null;
          actor_role?: string | null;
          generation_id?: string | null;
          checkout_order_id?: string | null;
          idempotency_key?: string | null;
          metadata?: Json;
          created_at?: string;
        };
        Update: never;
        Relationships: [
          {
            foreignKeyName: "credit_ledger_generation_id_fkey",
            columns: ['generation_id'],
            isOneToOne: false,
            referencedRelation: "generations",
            referencedColumns: ['id'],
          },
          {
            foreignKeyName: "credit_ledger_checkout_order_id_fkey",
            columns: ['checkout_order_id'],
            isOneToOne: false,
            referencedRelation: "checkout_orders",
            referencedColumns: ['id'],
          },
        ];
      };

      checkout_orders: {
        Row: {
          id: string;
          user_id: string;
          pack_slug: "starter" | "creator" | "studio";
          dodo_product_id: string;
          credits: number;
          amount_usd: number;
          currency: string;
          dodo_checkout_session_id: string | null;
          dodo_payment_id: string | null;
          status: "pending" | "paid" | "failed" | "refunded" | "disputed";
          fulfilled_at: string | null;
          fulfillment_key: string | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          pack_slug: Database["public"]["Tables"]["checkout_orders"]["Row"]["pack_slug"];
          dodo_product_id: string;
          credits: number;
          amount_usd: number;
          currency?: string;
          dodo_checkout_session_id?: string | null;
          dodo_payment_id?: string | null;
          status?: Database["public"]["Tables"]["checkout_orders"]["Row"]["status"];
          fulfilled_at?: string | null;
          fulfillment_key?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["checkout_orders"]["Insert"]
        >;
        Relationships: [
          {
            foreignKeyName: "checkout_orders_user_id_fkey",
            columns: ['user_id'],
            isOneToOne: false,
            referencedRelation: "auth.users",
            referencedColumns: ['id'],
          },
        ];
      };

      webhook_events: {
        Row: {
          id: string;
          provider: "clipsdk" | "dodo" | "resend";
          provider_event_id: string;
          event_type: string;
          signature_status: "verified" | "failed" | "missing";
          processing_status:
            | "received"
            | "processed"
            | "duplicate_ignored"
            | "failed"
            | "retrying";
          attempt: number;
          retry_count: number;
          last_error: string | null;
          payload: Json;
          related_record_type: string | null;
          related_record_id: string | null;
          received_at: string;
          processed_at: string | null;
        };
        Insert: {
          id?: string;
          provider: Database["public"]["Tables"]["webhook_events"]["Row"]["provider"];
          provider_event_id: string;
          event_type: string;
          signature_status: Database["public"]["Tables"]["webhook_events"]["Row"]["signature_status"];
          processing_status?: Database["public"]["Tables"]["webhook_events"]["Row"]["processing_status"];
          attempt?: number;
          retry_count?: number;
          last_error?: string | null;
          payload?: Json;
          related_record_type?: string | null;
          related_record_id?: string | null;
          received_at?: string;
          processed_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["webhook_events"]["Insert"]>;
        Relationships: [];
      };

      task_queue: {
        Row: {
          id: string;
          task_type: string;
          payload: Json;
          status: "pending" | "running" | "succeeded" | "failed" | "dead";
          locked_at: string | null;
          locked_by: string | null;
          attempts: number;
          max_attempts: number;
          last_error: string | null;
          run_at: string;
          next_retry_at: string | null;
          idempotency_key: string | null;
          queue: string;
          created_at: string;
          started_at: string | null;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          task_type: string;
          payload?: Json;
          status?: Database["public"]["Tables"]["task_queue"]["Row"]["status"];
          locked_at?: string | null;
          locked_by?: string | null;
          attempts?: number;
          max_attempts?: number;
          last_error?: string | null;
          run_at?: string;
          next_retry_at?: string | null;
          idempotency_key?: string | null;
          queue?: string;
          created_at?: string;
          started_at?: string | null;
          completed_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["task_queue"]["Insert"]>;
        Relationships: [];
      };

      showcase_clips: {
        Row: {
          id: string;
          title: string;
          category: string;
          duration_seconds: number;
          width: number;
          height: number;
          video_key: string;
          poster_key: string;
          public_base_url: string;
          alt_text: string;
          sort_order: number;
          featured: boolean;
          published: boolean;
          rights_cleared: boolean;
          rights_note: string | null;
          asset_verified: boolean;
          approved_by: string | null;
          approved_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          category: string;
          duration_seconds: number;
          width: number;
          height: number;
          video_key: string;
          poster_key: string;
          public_base_url: string;
          alt_text: string;
          sort_order?: number;
          featured?: boolean;
          published?: boolean;
          rights_cleared?: boolean;
          rights_note?: string | null;
          asset_verified?: boolean;
          approved_by?: string | null;
          approved_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["showcase_clips"]["Insert"]
        >;
        Relationships: [];
      };

      testimonials: {
        Row: {
          id: string;
          name: string;
          quote: string;
          avatar_path: string | null;
          sort_order: number;
          published: boolean;
          verified_genuine: boolean;
          authorised_by_author: boolean;
          approved_by: string | null;
          approved_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          quote: string;
          avatar_path?: string | null;
          sort_order?: number;
          published?: boolean;
          verified_genuine?: boolean;
          authorised_by_author?: boolean;
          approved_by?: string | null;
          approved_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["testimonials"]["Insert"]>;
        Relationships: [];
      };

      brand_logos: {
        Row: {
          id: string;
          name: string;
          display_name: string;
          alt_text: string;
          asset_path: string | null;
          monochrome_path: string | null;
          sort_order: number;
          published: boolean;
          relationship_verified: boolean;
          asset_licensed: boolean;
          approved_by: string | null;
          approved_at: string | null;
          note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          display_name: string;
          alt_text: string;
          asset_path?: string | null;
          monochrome_path?: string | null;
          sort_order?: number;
          published?: boolean;
          relationship_verified?: boolean;
          asset_licensed?: boolean;
          approved_by?: string | null;
          approved_at?: string | null;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["brand_logos"]["Insert"]>;
        Relationships: [];
      };

      contact_submissions: {
        Row: {
          id: string;
          name: string;
          email: string;
          subject: string;
          message: string;
          user_id: string | null;
          delivery_status: "not_sent" | "delivered" | "failed";
          resend_message_id: string | null;
          delivery_error: string | null;
          read_at: string | null;
          assigned_to: string | null;
          remote_ip: string | null;
          user_agent: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          subject: string;
          message: string;
          user_id?: string | null;
          delivery_status?: Database["public"]["Tables"]["contact_submissions"]["Row"]["delivery_status"];
          resend_message_id?: string | null;
          delivery_error?: string | null;
          read_at?: string | null;
          assigned_to?: string | null;
          remote_ip?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["contact_submissions"]["Insert"]
        >;
        Relationships: [];
      };

      support_messages: {
        Row: {
          id: string;
          user_id: string;
          reply_email: string;
          page_path: string | null;
          message: string;
          delivery_status: "not_sent" | "delivered" | "failed";
          resend_message_id: string | null;
          remote_ip: string | null;
          user_agent: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          reply_email: string;
          page_path?: string | null;
          message: string;
          delivery_status?: Database["public"]["Tables"]["support_messages"]["Row"]["delivery_status"];
          resend_message_id?: string | null;
          remote_ip?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["support_messages"]["Insert"]
        >;
        Relationships: [];
      };

      admin_notes: {
        Row: {
          id: string;
          user_id: string;
          author_id: string;
          author_name: string;
          author_role: string;
          body: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          author_id: string;
          author_name: string;
          author_role: string;
          body: string;
          created_at?: string;
        };
        Update: never;
        Relationships: [
          {
            foreignKeyName: "admin_notes_user_id_fkey",
            columns: ["user_id"],
            isOneToOne: false,
            referencedRelation: "profiles",
            referencedColumns: ["id"],
          },
        ];
      };

      app_settings: {
        Row: {
          key: string;
          value: string;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          key: string;
          value: string;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["app_settings"]["Insert"]>;
        Relationships: [];
      };

      admin_audit_logs: {
        Row: {
          id: string;
          actor_id: string | null;
          actor_name: string;
          actor_role: string;
          action: string;
          resource_type: string;
          resource_id: string;
          resource_label: string | null;
          previous_value: string | null;
          new_value: string | null;
          reason: string | null;
          request_ip: string | null;
          user_agent: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          actor_id?: string | null;
          actor_name: string;
          actor_role: string;
          action: string;
          resource_type: string;
          resource_id: string;
          resource_label?: string | null;
          previous_value?: string | null;
          new_value?: string | null;
          reason?: string | null;
          request_ip?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      claim_tasks: {
        Args: {
          worker_id: string;
          batch_size?: number;
          task_types?: string[];
        };
        Returns: Database["public"]["Tables"]["task_queue"]["Row"][];
      };
      reclaim_stale_tasks: {
        Args: { stale_after?: string };
        Returns: number;
      };
      reserve_credits: {
        Args: {
          p_user_id: string;
          p_amount: number;
          p_generation_id: string;
          p_idempotency_key: string;
          p_description?: string;
        };
        Returns: { ok: boolean; reserved: number; message: string }[];
      };
      settle_credits: {
        Args: {
          p_user_id: string;
          p_generation_id: string;
          p_reserved: number;
          p_actual: number;
          p_idempotency_key: string;
          p_description?: string;
        };
        Returns: { ok: boolean; charged: number; released: number; message: string }[];
      };
      release_credits: {
        Args: {
          p_user_id: string;
          p_generation_id: string;
          p_amount: number;
          p_idempotency_key: string;
          p_description?: string;
        };
        Returns: { ok: boolean; released: number; message: string }[];
      };
      grant_credits: {
        Args: {
          p_user_id: string;
          p_amount: number;
          p_kind: string;
          p_idempotency_key: string;
          p_description: string;
          p_checkout_order_id?: string | null;
          p_metadata?: Json;
          p_reason?: string | null;
          p_actor_id?: string | null;
          p_actor_role?: string | null;
        };
        Returns: { ok: boolean; granted: number; message: string }[];
      };
      adjust_credits: {
        Args: {
          p_user_id: string;
          p_amount: number;
          p_idempotency_key: string;
          p_reason: string;
          p_actor_id: string;
          p_actor_role: string;
          p_description?: string;
        };
        Returns: { ok: boolean; new_balance: number; message: string }[];
      };
    };
    Enums: {
      account_status:
        | "active"
        | "suspended"
        | "pending_verification"
        | "deactivated";
      upload_status:
        | "pending"
        | "uploading"
        | "complete"
        | "failed"
        | "abandoned";
      source_origin: "upload" | "url";
      generation_status:
        | "pending"
        | "queued"
        | "processing"
        | "copying"
        | "completed"
        | "failed"
        | "cancelled";
      task_status: "pending" | "running" | "succeeded" | "failed" | "dead";
      ledger_kind:
        | "purchase"
        | "promotional_grant"
        | "reservation"
        | "settlement"
        | "release"
        | "refund"
        | "adjustment";
      order_status: "pending" | "paid" | "failed" | "refunded" | "disputed";
      webhook_status:
        | "received"
        | "processed"
        | "duplicate_ignored"
        | "failed"
        | "retrying";
      admin_role: "user" | "admin" | "super_admin";
    };
    CompositeTypes: Record<string, never>;
  };
};

/** Convenience aliases for row shapes used in application code. */
export type Tables = Database["public"]["Tables"];
export type TableRow<K extends keyof Tables> = Tables[K]["Row"];
export type Profile = TableRow<"profiles">;
export type Generation = TableRow<"generations">;
export type Clip = TableRow<"clips">;
export type ClipAsset = TableRow<"clip_assets">;
export type CreditLedgerRow = TableRow<"credit_ledger">;
export type CheckoutOrder = TableRow<"checkout_orders">;
export type TaskQueueRow = TableRow<"task_queue">;
export type WebhookEvent = TableRow<"webhook_events">;
export type ContactSubmission = TableRow<"contact_submissions">;
export type AuditLogRow = TableRow<"admin_audit_logs">;
export type ShowcaseClip = TableRow<"showcase_clips">;
export type Testimonial = TableRow<"testimonials">;
export type BrandLogo = TableRow<"brand_logos">;
export type Project = TableRow<"projects">;
export type SourceVideo = TableRow<"source_videos">;
export type CreditAccount = TableRow<"credit_accounts">;
export type AdminRoleRow = TableRow<"admin_roles">;
export type AdminNote = TableRow<"admin_notes">;
export type AppSetting = TableRow<"app_settings">;
