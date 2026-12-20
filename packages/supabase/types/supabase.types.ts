export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      election_candidates: {
        Row: {
          age: number | null
          answered_at: string | null
          avatar_url: string | null
          contact_status: string
          created_at: string
          direct_answers: Json
          direct_headline: string
          district: string | null
          election_id: string
          election_result: string
          election_slug: string
          gazette_published_at: string | null
          gazette_url: string | null
          id: string
          is_ai_summarized: boolean
          is_published: boolean
          issue_answers: Json
          kana: string
          name: string
          official_url: string | null
          party_support: string
          policy_tags: string[]
          press_sources: Json
          press_summary: string
          profile_summary: string
          sns_url: string | null
          social_links: Json
          source_category: string
          source_note: string | null
          status: string
          updated_at: string
          vote_count: number | null
        }
        Insert: {
          age?: number | null
          answered_at?: string | null
          avatar_url?: string | null
          contact_status?: string
          created_at?: string
          direct_answers?: Json
          direct_headline?: string
          district?: string | null
          election_id: string
          election_result?: string
          election_slug: string
          gazette_published_at?: string | null
          gazette_url?: string | null
          id?: string
          is_ai_summarized?: boolean
          is_published?: boolean
          issue_answers?: Json
          kana?: string
          name: string
          official_url?: string | null
          party_support?: string
          policy_tags?: string[]
          press_sources?: Json
          press_summary?: string
          profile_summary?: string
          sns_url?: string | null
          social_links?: Json
          source_category?: string
          source_note?: string | null
          status?: string
          updated_at?: string
          vote_count?: number | null
        }
        Update: {
          age?: number | null
          answered_at?: string | null
          avatar_url?: string | null
          contact_status?: string
          created_at?: string
          direct_answers?: Json
          direct_headline?: string
          district?: string | null
          election_id?: string
          election_result?: string
          election_slug?: string
          gazette_published_at?: string | null
          gazette_url?: string | null
          id?: string
          is_ai_summarized?: boolean
          is_published?: boolean
          issue_answers?: Json
          kana?: string
          name?: string
          official_url?: string | null
          party_support?: string
          policy_tags?: string[]
          press_sources?: Json
          press_summary?: string
          profile_summary?: string
          sns_url?: string | null
          social_links?: Json
          source_category?: string
          source_note?: string | null
          status?: string
          updated_at?: string
          vote_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "election_candidates_election_id_fkey"
            columns: ["election_id"]
            isOneToOne: false
            referencedRelation: "election_settings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "election_candidates_election_slug_fkey"
            columns: ["election_slug"]
            isOneToOne: false
            referencedRelation: "election_settings"
            referencedColumns: ["slug"]
          },
        ]
      }
      election_settings: {
        Row: {
          created_at: string
          early_voting_end: string | null
          early_voting_start: string | null
          id: string
          is_published: boolean
          issue_fields: Json
          notice_date: string | null
          policy_note: string
          show_on_top: boolean
          slug: string
          title: string
          updated_at: string
          voting_date: string | null
        }
        Insert: {
          created_at?: string
          early_voting_end?: string | null
          early_voting_start?: string | null
          id?: string
          is_published?: boolean
          issue_fields?: Json
          notice_date?: string | null
          policy_note?: string
          show_on_top?: boolean
          slug: string
          title: string
          updated_at?: string
          voting_date?: string | null
        }
        Update: {
          created_at?: string
          early_voting_end?: string | null
          early_voting_start?: string | null
          id?: string
          is_published?: boolean
          issue_fields?: Json
          notice_date?: string | null
          policy_note?: string
          show_on_top?: boolean
          slug?: string
          title?: string
          updated_at?: string
          voting_date?: string | null
        }
        Relationships: []
      }
      homepage_content: {
        Row: {
          content: Json
          id: boolean
          revision: number
          updated_at: string
        }
        Insert: {
          content: Json
          id?: boolean
          revision: number
          updated_at?: string
        }
        Update: {
          content?: Json
          id?: boolean
          revision?: number
          updated_at?: string
        }
        Relationships: []
      }
      content_publications: {
        Row: {
          content_type: string
          content_id: string
          first_published_at: string | null
          is_public: boolean
          historical_date_unknown: boolean
        }
        Insert: {
          content_type: string
          content_id: string
          first_published_at?: string | null
          is_public: boolean
          historical_date_unknown?: boolean
        }
        Update: {
          content_type?: string
          content_id?: string
          first_published_at?: string | null
          is_public?: boolean
          historical_date_unknown?: boolean
        }
        Relationships: []
      }
      mayor_profile: {
        Row: {
          bio: string | null
          birth_date: string | null
          blog_url: string | null
          created_at: string
          end_date: string | null
          homepage: string | null
          id: number
          image_url: string | null
          is_current: boolean | null
          name: string | null
          name_kana: string | null
          official_url: string | null
          policy_heading: string | null
          policy_motto: string | null
          policy_pillars: string[] | null
          sns_links: Json | null
          start_date: string | null
          term_number: number | null
        }
        Insert: {
          bio?: string | null
          birth_date?: string | null
          blog_url?: string | null
          created_at?: string
          end_date?: string | null
          homepage?: string | null
          id?: number
          image_url?: string | null
          is_current?: boolean | null
          name?: string | null
          name_kana?: string | null
          official_url?: string | null
          policy_heading?: string | null
          policy_motto?: string | null
          policy_pillars?: string[] | null
          sns_links?: Json | null
          start_date?: string | null
          term_number?: number | null
        }
        Update: {
          bio?: string | null
          birth_date?: string | null
          blog_url?: string | null
          created_at?: string
          end_date?: string | null
          homepage?: string | null
          id?: number
          image_url?: string | null
          is_current?: boolean | null
          name?: string | null
          name_kana?: string | null
          official_url?: string | null
          policy_heading?: string | null
          policy_motto?: string | null
          policy_pillars?: string[] | null
          sns_links?: Json | null
          start_date?: string | null
          term_number?: number | null
        }
        Relationships: []
      }
      meetings: {
        Row: {
          created_at: string
          date: string | null
          id: number
          mayor_proposal_source_url: string | null
          mayor_proposal_summary: string | null
          mayor_proposal_text: string | null
          meeting_type: string | null
          term: string | null
          title: string | null
        }
        Insert: {
          created_at?: string
          date?: string | null
          id?: number
          mayor_proposal_source_url?: string | null
          mayor_proposal_summary?: string | null
          mayor_proposal_text?: string | null
          meeting_type?: string | null
          term?: string | null
          title?: string | null
        }
        Update: {
          created_at?: string
          date?: string | null
          id?: number
          mayor_proposal_source_url?: string | null
          mayor_proposal_summary?: string | null
          mayor_proposal_text?: string | null
          meeting_type?: string | null
          term?: string | null
          title?: string | null
        }
        Relationships: []
      }
      meeting_sessions: {
        Row: {
          attendees: Json | null
          bills: Json | null
          content: string | null
          created_at: string
          date: string | null
          decisions: string | null
          detailed_summary: string | null
          id: number
          meeting_id: number | null
          pdf_url: string | null
          session_title: string | null
          show_full_text: boolean
          summary: string | null
        }
        Insert: {
          attendees?: Json | null
          bills?: Json | null
          content?: string | null
          created_at?: string
          date?: string | null
          decisions?: string | null
          detailed_summary?: string | null
          id?: number
          meeting_id?: number | null
          pdf_url?: string | null
          session_title?: string | null
          show_full_text?: boolean
          summary?: string | null
        }
        Update: {
          attendees?: Json | null
          bills?: Json | null
          content?: string | null
          created_at?: string
          date?: string | null
          decisions?: string | null
          detailed_summary?: string | null
          id?: number
          meeting_id?: number | null
          pdf_url?: string | null
          session_title?: string | null
          show_full_text?: boolean
          summary?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "meeting_sessions_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      site_information: {
        Row: {
          id: string
          title: string
          body: string
          published_at: string
          is_published: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          body?: string
          published_at?: string
          is_published?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          title?: string
          body?: string
          published_at?: string
          is_published?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      bill_articles: {
        Row: {
          bill_id: number
          category: Database["public"]["Enums"]["article_category_enum"]
          cautious_voice: string
          created_at: string
          decision_date: string | null
          details: string
          first_published_at: string | null
          id: string
          interview_bill_id: string | null
          link_label: string | null
          link_url: string | null
          point_1: string
          point_2: string
          point_3: string
          positive_voice: string
          proposal_id: number | null
          publish_status: string
          reason: string
          related_links: Json | null
          source_refs: Json | null
          status_class: string
          status_label: string
          summary_line_1: string
          summary_line_2: string
          summary_line_3: string
          target_audience: string
          title: string
          updated_at: string
        }
        Insert: {
          bill_id: number
          category: Database["public"]["Enums"]["article_category_enum"]
          cautious_voice: string
          created_at?: string
          decision_date?: string | null
          details: string
          first_published_at?: string | null
          id?: string
          interview_bill_id?: string | null
          link_label?: string | null
          link_url?: string | null
          point_1: string
          point_2: string
          point_3: string
          positive_voice: string
          proposal_id?: number | null
          publish_status?: string
          reason: string
          related_links?: Json | null
          source_refs?: Json | null
          status_class: string
          status_label: string
          summary_line_1: string
          summary_line_2: string
          summary_line_3: string
          target_audience: string
          title: string
          updated_at?: string
        }
        Update: {
          bill_id?: number
          category?: Database["public"]["Enums"]["article_category_enum"]
          cautious_voice?: string
          created_at?: string
          decision_date?: string | null
          details?: string
          first_published_at?: string | null
          id?: string
          interview_bill_id?: string | null
          link_label?: string | null
          link_url?: string | null
          point_1?: string
          point_2?: string
          point_3?: string
          positive_voice?: string
          proposal_id?: number | null
          publish_status?: string
          reason?: string
          related_links?: Json | null
          source_refs?: Json | null
          status_class?: string
          status_label?: string
          summary_line_1?: string
          summary_line_2?: string
          summary_line_3?: string
          target_audience?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bill_articles_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: true
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bill_articles_interview_bill_id_fkey"
            columns: ["interview_bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bill_articles_interview_bill_id_fkey"
            columns: ["interview_bill_id"]
            isOneToOne: false
            referencedRelation: "meeting_bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bill_articles_interview_bill_id_fkey"
            columns: ["interview_bill_id"]
            isOneToOne: false
            referencedRelation: "topic_interview_bills"
            referencedColumns: ["id"]
          },
        ]
      }
      politician_speech_highlights: {
        Row: {
          context: string | null
          created_at: string
          id: string
          is_published: boolean
          meeting_session_id: number
          politician_id: string
          quote: string
          title: string
          updated_at: string
        }
        Insert: {
          context?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          meeting_session_id: number
          politician_id: string
          quote: string
          title: string
          updated_at?: string
        }
        Update: {
          context?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          meeting_session_id?: number
          politician_id?: string
          quote?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "politician_speech_highlights_meeting_session_id_fkey"
            columns: ["meeting_session_id"]
            isOneToOne: false
            referencedRelation: "meeting_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "politician_speech_highlights_politician_id_fkey"
            columns: ["politician_id"]
            isOneToOne: false
            referencedRelation: "politicians"
            referencedColumns: ["id"]
          },
        ]
      }
      office_terms: {
        Row: {
          created_at: string
          ended_on: string | null
          ended_source_url: string | null
          faction: string | null
          id: number
          mayor_id: number | null
          politician_id: string | null
          role: string
          seat_number: number | null
          source_url: string | null
          special_committee: string | null
          standing_committee: string | null
          started_on: string | null
          term_number: number | null
        }
        Insert: {
          created_at?: string
          ended_on?: string | null
          ended_source_url?: string | null
          faction?: string | null
          id?: never
          mayor_id?: number | null
          politician_id?: string | null
          role: string
          seat_number?: number | null
          source_url?: string | null
          special_committee?: string | null
          standing_committee?: string | null
          started_on?: string | null
          term_number?: number | null
        }
        Update: {
          created_at?: string
          ended_on?: string | null
          ended_source_url?: string | null
          faction?: string | null
          id?: never
          mayor_id?: number | null
          politician_id?: string | null
          role?: string
          seat_number?: number | null
          source_url?: string | null
          special_committee?: string | null
          standing_committee?: string | null
          started_on?: string | null
          term_number?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "office_terms_mayor_id_fkey"
            columns: ["mayor_id"]
            isOneToOne: false
            referencedRelation: "mayor_profile"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "office_terms_politician_id_fkey"
            columns: ["politician_id"]
            isOneToOne: false
            referencedRelation: "politicians"
            referencedColumns: ["id"]
          },
        ]
      }
      politicians: {
        Row: {
          address: string | null
          birth_date: string | null
          blog_url: string | null
          contact: string | null
          created_at: string
          election_count: number | null
          faction: string | null
          homepage: string | null
          id: string
          image_url: string | null
          is_current: boolean
          name: string
          name_kana: string | null
          number: number
          seat_number: number | null
          slug: string | null
          sns_links: Json | null
          special_committee: string | null
          standing_committee: string | null
        }
        Insert: {
          address?: string | null
          birth_date?: string | null
          blog_url?: string | null
          contact?: string | null
          created_at?: string
          election_count?: number | null
          faction?: string | null
          homepage?: string | null
          id?: string
          image_url?: string | null
          is_current?: boolean
          name: string
          name_kana?: string | null
          number?: number
          seat_number?: number | null
          slug?: string | null
          sns_links?: Json | null
          special_committee?: string | null
          standing_committee?: string | null
        }
        Update: {
          address?: string | null
          birth_date?: string | null
          blog_url?: string | null
          contact?: string | null
          created_at?: string
          election_count?: number | null
          faction?: string | null
          homepage?: string | null
          id?: string
          image_url?: string | null
          is_current?: boolean
          name?: string
          name_kana?: string | null
          number?: number
          seat_number?: number | null
          slug?: string | null
          sns_links?: Json | null
          special_committee?: string | null
          standing_committee?: string | null
        }
        Relationships: []
      }
      politician_factions: {
        Row: {
          created_at: string
          ended_on: string | null
          faction_id: string
          id: string
          politician_id: string
          source_url: string | null
          started_on: string | null
        }
        Insert: {
          created_at?: string
          ended_on?: string | null
          faction_id: string
          id?: string
          politician_id: string
          source_url?: string | null
          started_on?: string | null
        }
        Update: {
          created_at?: string
          ended_on?: string | null
          faction_id?: string
          id?: string
          politician_id?: string
          source_url?: string | null
          started_on?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "politician_factions_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "politician_factions_politician_id_fkey"
            columns: ["politician_id"]
            isOneToOne: false
            referencedRelation: "politicians"
            referencedColumns: ["id"]
          },
        ]
      }
      politician_committees: {
        Row: {
          committee_id: string
          created_at: string
          ended_on: string | null
          id: string
          politician_id: string
          source_url: string | null
          started_on: string | null
        }
        Insert: {
          committee_id: string
          created_at?: string
          ended_on?: string | null
          id?: string
          politician_id: string
          source_url?: string | null
          started_on?: string | null
        }
        Update: {
          committee_id?: string
          created_at?: string
          ended_on?: string | null
          id?: string
          politician_id?: string
          source_url?: string | null
          started_on?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "politician_committees_committee_id_fkey"
            columns: ["committee_id"]
            isOneToOne: false
            referencedRelation: "committees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "politician_committees_politician_id_fkey"
            columns: ["politician_id"]
            isOneToOne: false
            referencedRelation: "politicians"
            referencedColumns: ["id"]
          },
        ]
      }
      bill_contents: {
        Row: {
          bill_id: string
          content: string
          created_at: string
          difficulty_level: Database["public"]["Enums"]["difficulty_level_enum"]
          id: string
          summary: string
          title: string
          updated_at: string
        }
        Insert: {
          bill_id: string
          content: string
          created_at?: string
          difficulty_level: Database["public"]["Enums"]["difficulty_level_enum"]
          id?: string
          summary: string
          title: string
          updated_at?: string
        }
        Update: {
          bill_id?: string
          content?: string
          created_at?: string
          difficulty_level?: Database["public"]["Enums"]["difficulty_level_enum"]
          id?: string
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bill_contents_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
        ]
      }
      bill_discussions: {
        Row: {
          answer_raw: string | null
          answer_summary: string | null
          answerer_name: string | null
          answerer_role: string | null
          bill_id: string
          created_at: string
          exchange_count: number
          id: string
          question_raw: string | null
          question_summary: string | null
          questioner_name: string
          questioner_number: string | null
          questioner_party: string | null
          politician_id: string | null
          source_url: string | null
          session_day: number
        }
        Insert: {
          answer_raw?: string | null
          answer_summary?: string | null
          answerer_name?: string | null
          answerer_role?: string | null
          bill_id: string
          created_at?: string
          exchange_count?: number
          id?: string
          question_raw?: string | null
          question_summary?: string | null
          questioner_name: string
          questioner_number?: string | null
          questioner_party?: string | null
          politician_id?: string | null
          source_url?: string | null
          session_day: number
        }
        Update: {
          answer_raw?: string | null
          answer_summary?: string | null
          answerer_name?: string | null
          answerer_role?: string | null
          bill_id?: string
          created_at?: string
          exchange_count?: number
          id?: string
          question_raw?: string | null
          question_summary?: string | null
          questioner_name?: string
          questioner_number?: string | null
          questioner_party?: string | null
          politician_id?: string | null
          source_url?: string | null
          session_day?: number
        }
        Relationships: [
          {
            foreignKeyName: "bill_discussions_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bill_discussions_politician_id_fkey"
            columns: ["politician_id"]
            isOneToOne: false
            referencedRelation: "politicians"
            referencedColumns: ["id"]
          },
        ]
      }
      bill_votes: {
        Row: {
          bill_id: string
          bill_number: string
          created_at: string
          decision_date: string
          id: string
          meeting: string
          scope_note: string | null
          source_page: number
          source_url: string
          target_title: string
          updated_at: string
          votes: Json
        }
        Insert: {
          bill_id: string
          bill_number: string
          created_at?: string
          decision_date: string
          id?: string
          meeting: string
          scope_note?: string | null
          source_page?: number
          source_url: string
          target_title: string
          updated_at?: string
          votes?: Json
        }
        Update: {
          bill_id?: string
          bill_number?: string
          created_at?: string
          decision_date?: string
          id?: string
          meeting?: string
          scope_note?: string | null
          source_page?: number
          source_url?: string
          target_title?: string
          updated_at?: string
          votes?: Json
        }
        Relationships: [
          {
            foreignKeyName: "bill_votes_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: true
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
        ]
      }
      bills: {
        Row: {
          bill_number: string
          bill_type: string
          committee_id: string | null
          council_session_id: string | null
          created_at: string
          discussion_overview_points: string[]
          id: string
          is_featured: boolean
          name: string
          publish_status: Database["public"]["Enums"]["bill_publish_status"]
          publish_status_order: number | null
          published_at: string | null
          share_thumbnail_url: string | null
          source: string
          source_url: string | null
          status: Database["public"]["Enums"]["bill_status_enum"]
          status_note: string | null
          status_order: number | null
          thumbnail_url: string | null
          updated_at: string
        }
        Insert: {
          bill_number?: string
          bill_type?: string
          committee_id?: string | null
          council_session_id?: string | null
          created_at?: string
          discussion_overview_points?: string[]
          id?: string
          is_featured?: boolean
          name: string
          publish_status?: Database["public"]["Enums"]["bill_publish_status"]
          publish_status_order?: number | null
          published_at?: string | null
          share_thumbnail_url?: string | null
          source?: string
          source_url?: string | null
          status: Database["public"]["Enums"]["bill_status_enum"]
          status_note?: string | null
          status_order?: number | null
          thumbnail_url?: string | null
          updated_at?: string
        }
        Update: {
          bill_number?: string
          bill_type?: string
          committee_id?: string | null
          council_session_id?: string | null
          created_at?: string
          discussion_overview_points?: string[]
          id?: string
          is_featured?: boolean
          name?: string
          publish_status?: Database["public"]["Enums"]["bill_publish_status"]
          publish_status_order?: number | null
          published_at?: string | null
          share_thumbnail_url?: string | null
          source?: string
          source_url?: string | null
          status?: Database["public"]["Enums"]["bill_status_enum"]
          status_note?: string | null
          status_order?: number | null
          thumbnail_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bills_committee_id_fkey"
            columns: ["committee_id"]
            isOneToOne: false
            referencedRelation: "committees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bills_diet_session_id_fkey"
            columns: ["council_session_id"]
            isOneToOne: false
            referencedRelation: "council_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      bills_tags: {
        Row: {
          bill_id: string
          created_at: string
          tag_id: string
        }
        Insert: {
          bill_id: string
          created_at?: string
          tag_id: string
        }
        Update: {
          bill_id?: string
          created_at?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bills_tags_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bills_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_initiatives: {
        Row: {
          badge: string | null
          budget_amount: number | null
          created_at: string
          description: string | null
          id: string
          sort_order: number
          theme_id: string
          title: string
          updated_at: string
        }
        Insert: {
          badge?: string | null
          budget_amount?: number | null
          created_at?: string
          description?: string | null
          id?: string
          sort_order?: number
          theme_id: string
          title: string
          updated_at?: string
        }
        Update: {
          badge?: string | null
          budget_amount?: number | null
          created_at?: string
          description?: string | null
          id?: string
          sort_order?: number
          theme_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_initiatives_theme_id_fkey"
            columns: ["theme_id"]
            isOneToOne: false
            referencedRelation: "budget_themes"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_overviews: {
        Row: {
          council_session_id: string
          created_at: string
          department_name: string
          department_slug: string
          direction: string | null
          id: string
          prev_budget: number | null
          publish_status: string
          sort_order: number
          source_url: string | null
          total_budget: number | null
          updated_at: string
        }
        Insert: {
          council_session_id: string
          created_at?: string
          department_name: string
          department_slug: string
          direction?: string | null
          id?: string
          prev_budget?: number | null
          publish_status?: string
          sort_order?: number
          source_url?: string | null
          total_budget?: number | null
          updated_at?: string
        }
        Update: {
          council_session_id?: string
          created_at?: string
          department_name?: string
          department_slug?: string
          direction?: string | null
          id?: string
          prev_budget?: number | null
          publish_status?: string
          sort_order?: number
          source_url?: string | null
          total_budget?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_overviews_council_session_id_fkey"
            columns: ["council_session_id"]
            isOneToOne: false
            referencedRelation: "council_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_themes: {
        Row: {
          ai_summary: string | null
          budget_amount: number | null
          created_at: string
          id: string
          overview_id: string
          sort_order: number
          title: string
          updated_at: string
        }
        Insert: {
          ai_summary?: string | null
          budget_amount?: number | null
          created_at?: string
          id?: string
          overview_id: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          ai_summary?: string | null
          budget_amount?: number | null
          created_at?: string
          id?: string
          overview_id?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_themes_overview_id_fkey"
            columns: ["overview_id"]
            isOneToOne: false
            referencedRelation: "budget_overviews"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_usage_events: {
        Row: {
          cost_usd: number
          created_at: string
          id: string
          input_tokens: number
          metadata: Json | null
          model: string
          occurred_at: string
          output_tokens: number
          prompt_name: string | null
          session_id: string | null
          total_tokens: number
          user_id: string
        }
        Insert: {
          cost_usd?: number
          created_at?: string
          id?: string
          input_tokens?: number
          metadata?: Json | null
          model: string
          occurred_at?: string
          output_tokens?: number
          prompt_name?: string | null
          session_id?: string | null
          total_tokens?: number
          user_id: string
        }
        Update: {
          cost_usd?: number
          created_at?: string
          id?: string
          input_tokens?: number
          metadata?: Json | null
          model?: string
          occurred_at?: string
          output_tokens?: number
          prompt_name?: string | null
          session_id?: string | null
          total_tokens?: number
          user_id?: string
        }
        Relationships: []
      }
      committee_meeting_topics: {
        Row: {
          bill_id: string | null
          budget_overview_id: string | null
          created_at: string
          discussion_summary: string | null
          end_voice_no: number | null
          id: string
          meeting_id: string
          speakers: Json
          start_voice_no: number | null
          summary: string | null
          title: string
          topic_order: number
          updated_at: string
        }
        Insert: {
          bill_id?: string | null
          budget_overview_id?: string | null
          created_at?: string
          discussion_summary?: string | null
          end_voice_no?: number | null
          id?: string
          meeting_id: string
          speakers?: Json
          start_voice_no?: number | null
          summary?: string | null
          title: string
          topic_order: number
          updated_at?: string
        }
        Update: {
          bill_id?: string | null
          budget_overview_id?: string | null
          created_at?: string
          discussion_summary?: string | null
          end_voice_no?: number | null
          id?: string
          meeting_id?: string
          speakers?: Json
          start_voice_no?: number | null
          summary?: string | null
          title?: string
          topic_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "committee_meeting_topics_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "committee_meeting_topics_budget_overview_id_fkey"
            columns: ["budget_overview_id"]
            isOneToOne: false
            referencedRelation: "budget_overviews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "committee_meeting_topics_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "committee_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      committee_meetings: {
        Row: {
          committee_id: string | null
          committee_name: string
          committee_slug: string
          created_at: string
          id: string
          meeting_date: string
          publish_status: string
          raw_text: string
          source_document_id: number
          source_url: string
          speeches: Json
          summary: string | null
          title: string
          updated_at: string
        }
        Insert: {
          committee_id?: string | null
          committee_name: string
          committee_slug: string
          created_at?: string
          id?: string
          meeting_date: string
          publish_status?: string
          raw_text: string
          source_document_id: number
          source_url: string
          speeches?: Json
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          committee_id?: string | null
          committee_name?: string
          committee_slug?: string
          created_at?: string
          id?: string
          meeting_date?: string
          publish_status?: string
          raw_text?: string
          source_document_id?: number
          source_url?: string
          speeches?: Json
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "committee_meetings_committee_id_fkey"
            columns: ["committee_id"]
            isOneToOne: false
            referencedRelation: "committees"
            referencedColumns: ["id"]
          },
        ]
      }
      committees: {
        Row: {
          committee_type: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          committee_type?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          committee_type?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      council_sessions: {
        Row: {
          council_url: string | null
          created_at: string
          end_date: string | null
          id: string
          is_active: boolean
          name: string
          slug: string | null
          start_date: string
          updated_at: string
        }
        Insert: {
          council_url?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          is_active?: boolean
          name: string
          slug?: string | null
          start_date: string
          updated_at?: string
        }
        Update: {
          council_url?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          is_active?: boolean
          name?: string
          slug?: string | null
          start_date?: string
          updated_at?: string
        }
        Relationships: []
      }
      expert_registrations: {
        Row: {
          affiliation: string
          created_at: string
          email: string
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          affiliation: string
          created_at?: string
          email: string
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          affiliation?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      faction_stances: {
        Row: {
          bill_id: string
          comment: string | null
          created_at: string
          faction_id: string
          id: string
          type: Database["public"]["Enums"]["stance_type_enum"]
          updated_at: string
        }
        Insert: {
          bill_id: string
          comment?: string | null
          created_at?: string
          faction_id: string
          id?: string
          type: Database["public"]["Enums"]["stance_type_enum"]
          updated_at?: string
        }
        Update: {
          bill_id?: string
          comment?: string | null
          created_at?: string
          faction_id?: string
          id?: string
          type?: Database["public"]["Enums"]["stance_type_enum"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "faction_stances_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faction_stances_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
        ]
      }
      factions: {
        Row: {
          alternative_names: string[]
          created_at: string
          display_name: string
          id: string
          is_active: boolean
          logo_url: string | null
          name: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          alternative_names?: string[]
          created_at?: string
          display_name: string
          id?: string
          is_active?: boolean
          logo_url?: string | null
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          alternative_names?: string[]
          created_at?: string
          display_name?: string
          id?: string
          is_active?: boolean
          logo_url?: string | null
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      general_questions: {
        Row: {
          answer_raw_text: string | null
          council_session_id: string
          created_at: string | null
          id: string
          politician_id: string | null
          publish_status: string
          question_order: number
          questioner_name: string
          questioner_number: number | null
          questioner_party: string | null
          raw_text: string | null
          session_day: number
          source_url: string | null
          summary: string | null
          topics: Json
          updated_at: string | null
        }
        Insert: {
          answer_raw_text?: string | null
          council_session_id: string
          created_at?: string | null
          id?: string
          politician_id?: string | null
          publish_status?: string
          question_order?: number
          questioner_name: string
          questioner_number?: number | null
          questioner_party?: string | null
          raw_text?: string | null
          session_day?: number
          source_url?: string | null
          summary?: string | null
          topics?: Json
          updated_at?: string | null
        }
        Update: {
          answer_raw_text?: string | null
          council_session_id?: string
          created_at?: string | null
          id?: string
          politician_id?: string | null
          publish_status?: string
          question_order?: number
          questioner_name?: string
          questioner_number?: number | null
          questioner_party?: string | null
          raw_text?: string | null
          session_day?: number
          source_url?: string | null
          summary?: string | null
          topics?: Json
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "general_questions_council_session_id_fkey"
            columns: ["council_session_id"]
            isOneToOne: false
            referencedRelation: "council_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "general_questions_politician_id_fkey"
            columns: ["politician_id"]
            isOneToOne: false
            referencedRelation: "politicians"
            referencedColumns: ["id"]
          },
        ]
      }
      interview_configs: {
        Row: {
          bill_id: string | null
          chat_model: string | null
          created_at: string
          election_id: string | null
          estimated_duration: number | null
          id: string
          knowledge_source: string | null
          mode: Database["public"]["Enums"]["interview_mode_enum"]
          name: string
          status: Database["public"]["Enums"]["interview_config_status_enum"]
          themes: string[] | null
          updated_at: string
        }
        Insert: {
          bill_id?: string | null
          chat_model?: string | null
          created_at?: string
          election_id?: string | null
          estimated_duration?: number | null
          id?: string
          knowledge_source?: string | null
          mode?: Database["public"]["Enums"]["interview_mode_enum"]
          name: string
          status?: Database["public"]["Enums"]["interview_config_status_enum"]
          themes?: string[] | null
          updated_at?: string
        }
        Update: {
          bill_id?: string | null
          chat_model?: string | null
          created_at?: string
          election_id?: string | null
          estimated_duration?: number | null
          id?: string
          knowledge_source?: string | null
          mode?: Database["public"]["Enums"]["interview_mode_enum"]
          name?: string
          status?: Database["public"]["Enums"]["interview_config_status_enum"]
          themes?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "interview_configs_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interview_configs_election_id_fkey"
            columns: ["election_id"]
            isOneToOne: false
            referencedRelation: "election_settings"
            referencedColumns: ["id"]
          },
        ]
      }
      interview_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          interview_session_id: string
          role: Database["public"]["Enums"]["interview_role_enum"]
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          interview_session_id: string
          role: Database["public"]["Enums"]["interview_role_enum"]
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          interview_session_id?: string
          role?: Database["public"]["Enums"]["interview_role_enum"]
        }
        Relationships: [
          {
            foreignKeyName: "interview_messages_interview_session_id_fkey"
            columns: ["interview_session_id"]
            isOneToOne: false
            referencedRelation: "interview_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      interview_questions: {
        Row: {
          created_at: string
          follow_up_guide: string | null
          id: string
          interview_config_id: string
          question: string
          question_order: number
          quick_replies: string[] | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          follow_up_guide?: string | null
          id?: string
          interview_config_id: string
          question: string
          question_order: number
          quick_replies?: string[] | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          follow_up_guide?: string | null
          id?: string
          interview_config_id?: string
          question?: string
          question_order?: number
          quick_replies?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "interview_questions_interview_config_id_fkey"
            columns: ["interview_config_id"]
            isOneToOne: false
            referencedRelation: "interview_configs"
            referencedColumns: ["id"]
          },
        ]
      }
      interview_report: {
        Row: {
          created_at: string
          id: string
          interview_session_id: string
          is_public_by_admin: boolean
          is_public_by_user: boolean
          municipality_connection: "resident" | "connected" | "other" | null
          opinions: Json | null
          role: Database["public"]["Enums"]["interview_report_role_enum"] | null
          role_description: string | null
          role_title: string | null
          scores: Json | null
          stance: Database["public"]["Enums"]["stance_type_enum"] | null
          summary: string | null
          topic_voice_featured_at: string | null
          topic_voice_first_featured_at: string | null
          total_score: number | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          interview_session_id: string
          is_public_by_admin?: boolean
          is_public_by_user?: boolean
          municipality_connection?: "resident" | "connected" | "other" | null
          opinions?: Json | null
          role?:
            | Database["public"]["Enums"]["interview_report_role_enum"]
            | null
          role_description?: string | null
          role_title?: string | null
          scores?: Json | null
          stance?: Database["public"]["Enums"]["stance_type_enum"] | null
          summary?: string | null
          topic_voice_featured_at?: string | null
          topic_voice_first_featured_at?: string | null
          total_score?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          interview_session_id?: string
          is_public_by_admin?: boolean
          is_public_by_user?: boolean
          municipality_connection?: "resident" | "connected" | "other" | null
          opinions?: Json | null
          role?:
            | Database["public"]["Enums"]["interview_report_role_enum"]
            | null
          role_description?: string | null
          role_title?: string | null
          scores?: Json | null
          stance?: Database["public"]["Enums"]["stance_type_enum"] | null
          summary?: string | null
          topic_voice_featured_at?: string | null
          topic_voice_first_featured_at?: string | null
          total_score?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "interview_report_interview_session_id_fkey"
            columns: ["interview_session_id"]
            isOneToOne: true
            referencedRelation: "interview_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      interview_sessions: {
        Row: {
          archived_at: string | null
          completed_at: string | null
          created_at: string
          id: string
          interview_config_id: string
          langfuse_session_id: string | null
          nickname: string | null
          rating: number | null
          started_at: string
          updated_at: string
          user_id: string
        }
        Insert: {
          archived_at?: string | null
          completed_at?: string | null
          created_at?: string
          id?: string
          interview_config_id: string
          langfuse_session_id?: string | null
          nickname?: string | null
          rating?: number | null
          started_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          archived_at?: string | null
          completed_at?: string | null
          created_at?: string
          id?: string
          interview_config_id?: string
          langfuse_session_id?: string | null
          nickname?: string | null
          rating?: number | null
          started_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "interview_sessions_interview_config_id_fkey"
            columns: ["interview_config_id"]
            isOneToOne: false
            referencedRelation: "interview_configs"
            referencedColumns: ["id"]
          },
        ]
      }
      press_conference_items: {
        Row: {
          created_at: string | null
          detail: string | null
          id: string
          item_type: string
          material_url: string | null
          order_index: number
          press_conference_id: string
          summary: string | null
          title: string
        }
        Insert: {
          created_at?: string | null
          detail?: string | null
          id?: string
          item_type: string
          material_url?: string | null
          order_index: number
          press_conference_id: string
          summary?: string | null
          title: string
        }
        Update: {
          created_at?: string | null
          detail?: string | null
          id?: string
          item_type?: string
          material_url?: string | null
          order_index?: number
          press_conference_id?: string
          summary?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "press_conference_items_press_conference_id_fkey"
            columns: ["press_conference_id"]
            isOneToOne: false
            referencedRelation: "press_conferences"
            referencedColumns: ["id"]
          },
        ]
      }
      press_conference_turns: {
        Row: {
          content: string
          created_at: string | null
          id: string
          order_index: number
          press_conference_item_id: string
          speaker: string
          speaker_name: string | null
        }
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          order_index: number
          press_conference_item_id: string
          speaker: string
          speaker_name?: string | null
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          order_index?: number
          press_conference_item_id?: string
          speaker?: string
          speaker_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "press_conference_turns_press_conference_item_id_fkey"
            columns: ["press_conference_item_id"]
            isOneToOne: false
            referencedRelation: "press_conference_items"
            referencedColumns: ["id"]
          },
        ]
      }
      proposals: {
        Row: {
          badge: string | null
          con: string | null
          created_at: string
          gikaiDetail: string | null
          giketu_date: string | null
          id: number
          impact: string | null
          link_label: string | null
          link_url: string | null
          point1: string | null
          point2: string | null
          point3: string | null
          pro: string | null
          published_date: string | null
          reason: string | null
          status: string | null
          statusClass: string | null
          summary1: string | null
          summary2: string | null
          summary3: string | null
          title: string | null
        }
        Insert: {
          badge?: string | null
          con?: string | null
          created_at?: string
          gikaiDetail?: string | null
          giketu_date?: string | null
          id?: number
          impact?: string | null
          link_label?: string | null
          link_url?: string | null
          point1?: string | null
          point2?: string | null
          point3?: string | null
          pro?: string | null
          published_date?: string | null
          reason?: string | null
          status?: string | null
          statusClass?: string | null
          summary1?: string | null
          summary2?: string | null
          summary3?: string | null
          title?: string | null
        }
        Update: {
          badge?: string | null
          con?: string | null
          created_at?: string
          gikaiDetail?: string | null
          giketu_date?: string | null
          id?: number
          impact?: string | null
          link_label?: string | null
          link_url?: string | null
          point1?: string | null
          point2?: string | null
          point3?: string | null
          pro?: string | null
          published_date?: string | null
          reason?: string | null
          status?: string | null
          statusClass?: string | null
          summary1?: string | null
          summary2?: string | null
          summary3?: string | null
          title?: string | null
        }
        Relationships: []
      }
      press_conferences: {
        Row: {
          created_at: string | null
          held_at: string
          id: string
          slug: string
          status: string
          title: string
          updated_at: string | null
          youtube_url: string | null
        }
        Insert: {
          created_at?: string | null
          held_at: string
          id?: string
          slug: string
          status?: string
          title: string
          updated_at?: string | null
          youtube_url?: string | null
        }
        Update: {
          created_at?: string | null
          held_at?: string
          id?: string
          slug?: string
          status?: string
          title?: string
          updated_at?: string | null
          youtube_url?: string | null
        }
        Relationships: []
      }
      preview_tokens: {
        Row: {
          bill_id: string
          created_at: string
          created_by: string | null
          expires_at: string
          id: string
          token: string
        }
        Insert: {
          bill_id: string
          created_at?: string
          created_by?: string | null
          expires_at: string
          id?: string
          token: string
        }
        Update: {
          bill_id?: string
          created_at?: string
          created_by?: string | null
          expires_at?: string
          id?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "preview_tokens_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
        ]
      }
      report_reactions: {
        Row: {
          created_at: string
          id: string
          interview_report_id: string
          reaction_type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          interview_report_id: string
          reaction_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          interview_report_id?: string
          reaction_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_reactions_interview_report_id_fkey"
            columns: ["interview_report_id"]
            isOneToOne: false
            referencedRelation: "interview_report"
            referencedColumns: ["id"]
          },
        ]
      }
      tags: {
        Row: {
          created_at: string
          description: string | null
          featured_priority: number | null
          id: string
          label: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          featured_priority?: number | null
          id?: string
          label: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          featured_priority?: number | null
          id?: string
          label?: string
          updated_at?: string
        }
        Relationships: []
      }
      topic_analysis_classifications: {
        Row: {
          id: string
          interview_report_id: string
          opinion_index: number
          topic_id: string
          version_id: string
        }
        Insert: {
          id?: string
          interview_report_id: string
          opinion_index: number
          topic_id: string
          version_id: string
        }
        Update: {
          id?: string
          interview_report_id?: string
          opinion_index?: number
          topic_id?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "topic_analysis_classifications_interview_report_id_fkey"
            columns: ["interview_report_id"]
            isOneToOne: false
            referencedRelation: "interview_report"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "topic_analysis_classifications_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topic_analysis_topics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "topic_analysis_classifications_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "topic_analysis_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      topic_analysis_topics: {
        Row: {
          created_at: string
          description_md: string
          id: string
          name: string
          representative_opinions: Json
          sort_order: number
          version_id: string
        }
        Insert: {
          created_at?: string
          description_md: string
          id?: string
          name: string
          representative_opinions?: Json
          sort_order?: number
          version_id: string
        }
        Update: {
          created_at?: string
          description_md?: string
          id?: string
          name?: string
          representative_opinions?: Json
          sort_order?: number
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "topic_analysis_topics_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "topic_analysis_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      topic_analysis_versions: {
        Row: {
          bill_id: string
          completed_at: string | null
          created_at: string
          current_step: string | null
          error_message: string | null
          id: string
          intermediate_results: Json | null
          phase_data: Json | null
          started_at: string | null
          status: string
          summary_md: string | null
          updated_at: string
          version: number
        }
        Insert: {
          bill_id: string
          completed_at?: string | null
          created_at?: string
          current_step?: string | null
          error_message?: string | null
          id?: string
          intermediate_results?: Json | null
          phase_data?: Json | null
          started_at?: string | null
          status?: string
          summary_md?: string | null
          updated_at?: string
          version: number
        }
        Update: {
          bill_id?: string
          completed_at?: string | null
          created_at?: string
          current_step?: string | null
          error_message?: string | null
          id?: string
          intermediate_results?: Json | null
          phase_data?: Json | null
          started_at?: string | null
          status?: string
          summary_md?: string | null
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "topic_analysis_versions_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      save_admin_homepage_content: {
        Args: { content_input: Json; expected_revision: number }
        Returns: number
      }
      create_admin_topic_content: {
        Args: { content_input: Json }
        Returns: string
      }
      change_office_term: {
        // postgres-meta omits NULL support for the six action-dependent inputs.
        Args: {
          p_action: string
          p_ended_on: string | null
          p_expected_term: number | null
          p_person_id: string
          p_role: string
          p_seat_number: number | null
          p_source_url: string
          p_started_on: string | null
          p_successor_id: string | null
          p_term_number: number | null
        }
        Returns: number
      }
      save_admin_topic_with_sources: {
        Args: {
          article_id: string
          expected_updated_at: string
          content_input: Json
        }
        Returns: undefined
      }
      is_content_public: {
        Args: { content_type: string; content: Json }
        Returns: boolean
      }
      save_admin_topic_content: {
        Args: {
          article_id: string
          content_input: Json
          expected_updated_at: string
        }
        Returns: undefined
      }
      save_admin_topic_content_legacy: {
        Args: {
          article_id: string
          content_input: Json
          expected_updated_at: string
        }
        Returns: undefined
      }
      count_reactions_by_report_ids: {
        Args: { report_ids: string[] }
        Returns: {
          cnt: number
          interview_report_id: string
          reaction_type: string
        }[]
      }
      get_admin_users: {
        Args: never
        Returns: {
          created_at: string
          email: string
          id: string
          last_sign_in_at: string
        }[]
      }
      get_interview_message_counts: {
        Args: { session_ids: string[] }
        Returns: {
          interview_session_id: string
          message_count: number
        }[]
      }
      is_admin: { Args: never; Returns: boolean }
      set_active_council_session: {
        Args: { target_session_id: string }
        Returns: undefined
      }
    }
    Enums: {
      bill_publish_status: "draft" | "published" | "coming_soon"
      article_category_enum:
        | "childcare_education"
        | "safety_disaster"
        | "community_living"
        | "governance_election"
      bill_status_enum:
        | "preparing"
        | "submitted"
        | "in_committee"
        | "plenary_session"
        | "approved"
        | "rejected"
        | "adopted"
        | "partially_adopted"
        | "reported"
      difficulty_level_enum: "normal" | "hard"
      interview_config_status_enum: "public" | "closed"
      interview_mode_enum: "loop" | "bulk"
      interview_report_role_enum:
        | "subject_expert"
        | "work_related"
        | "daily_life_affected"
        | "general_citizen"
      interview_role_enum: "assistant" | "user"
      stance_type_enum:
        | "for"
        | "against"
        | "neutral"
        | "conditional_for"
        | "conditional_against"
        | "considering"
        | "continued_deliberation"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      bill_publish_status: ["draft", "published", "coming_soon"],
      bill_status_enum: [
        "preparing",
        "submitted",
        "in_committee",
        "plenary_session",
        "approved",
        "rejected",
        "adopted",
        "partially_adopted",
        "reported",
      ],
      difficulty_level_enum: ["normal", "hard"],
      interview_config_status_enum: ["public", "closed"],
      interview_mode_enum: ["loop", "bulk"],
      interview_report_role_enum: [
        "subject_expert",
        "work_related",
        "daily_life_affected",
        "general_citizen",
      ],
      interview_role_enum: ["assistant", "user"],
      stance_type_enum: [
        "for",
        "against",
        "neutral",
        "conditional_for",
        "conditional_against",
        "considering",
        "continued_deliberation",
      ],
    },
  },
} as const
