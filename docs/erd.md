# Entity-Relationship Diagram (ERD) — Kavi Interior Designer

This document defines the complete PostgreSQL relational schema implemented with Drizzle ORM for Kavi Interior Designer.

---

## Mermaid ER Diagram

```mermaid
erDiagram
    USERS ||--o{ ENQUIRIES : "assigned_to"
    USERS ||--o{ FOLLOW_UPS : "assigned_to"
    USERS ||--o{ TEAM_ASSIGNMENTS : "assigned_worker"
    USERS ||--o{ PROJECT_PROGRESS_UPDATES : "posted_by"

    CUSTOMERS ||--o{ ENQUIRIES : "submits"
    CUSTOMERS ||--o{ TESTIMONIALS : "provides"

    SERVICES ||--o{ PROJECT_SERVICES : "tagged_in"
    SERVICES ||--o{ PRICE_RULES : "has_pricing"

    PROJECTS ||--o{ PROJECT_IMAGES : "contains_photos"
    PROJECTS ||--o{ PROJECT_SERVICES : "categorized_under"
    PROJECTS ||--o{ PROJECT_PROGRESS_UPDATES : "receives_updates"
    PROJECTS ||--o{ TEAM_ASSIGNMENTS : "has_workers"
    PROJECTS ||--o{ TESTIMONIALS : "referenced_in"
    PROJECTS |o--o| ENQUIRIES : "sourced_from"

    PROJECT_PROGRESS_UPDATES ||--o{ PROJECT_MEDIA : "attaches"

    ENQUIRIES ||--o{ ENQUIRY_EVENTS : "audit_log"
    ENQUIRIES ||--o{ FOLLOW_UPS : "schedules"
    ENQUIRIES ||--o{ ESTIMATES : "linked_to"
    ENQUIRIES ||--o{ QUOTATIONS : "generates"
    ENQUIRIES ||--o{ CONVERSATIONS : "associated_with"
    ENQUIRIES ||--o{ UPLOADS : "includes"

    QUOTATIONS ||--o{ QUOTATION_ITEMS : "details"

    MATERIALS ||--o{ PRICE_RULES : "configures"

    CONVERSATIONS ||--o{ MESSAGES : "contains"
    CONVERSATIONS ||--o{ UPLOADS : "attaches"

    USERS {
        uuid id PK
        string name
        string email UK
        string phone
        string role "owner | manager | team"
        string password_hash
        boolean active
        timestamp deleted_at
        timestamp created_at
        timestamp updated_at
    }

    CUSTOMERS {
        uuid id PK
        string name
        string phone "indexed"
        string alt_phone
        string email
        string city
        string address
        string preferred_language "en | ta"
        text notes
        timestamp deleted_at
        timestamp created_at
        timestamp updated_at
    }

    SERVICES {
        uuid id PK
        string slug UK
        string name_en
        string name_ta
        boolean active
        integer sort_order
        timestamp created_at
        timestamp updated_at
    }

    ENQUIRIES {
        uuid id PK
        uuid customer_id FK
        string source
        string utm_source
        string utm_medium
        string utm_campaign
        string landing_page
        jsonb services_requested
        string property_type "house | apartment | office | shop | showroom"
        string rooms
        string approx_size
        string budget_band
        string style
        string timeline
        text message
        string status "new | contacted | site_visit_scheduled | measurement_done | quotation_sent | follow_up | approved | project_started | completed | lost"
        uuid assigned_to FK
        text lost_reason
        string consent_text_version
        timestamp consented_at
        timestamp created_at
        timestamp updated_at
    }

    ENQUIRY_EVENTS {
        uuid id PK
        uuid enquiry_id FK
        string type "status_change | call | whatsapp | note | followup_done"
        string actor
        text body
        timestamp created_at
    }

    FOLLOW_UPS {
        uuid id PK
        uuid enquiry_id FK
        timestamp due_at
        string type "call | whatsapp | site_visit | quote_review"
        uuid assigned_to FK
        timestamp done_at
        text outcome
        timestamp created_at
        timestamp updated_at
    }

    PROJECTS {
        uuid id PK
        string slug UK
        string title
        string title_ta
        string city
        string city_ta
        string area_or_locality
        string property_type
        text description
        text description_ta
        boolean is_published
        boolean has_client_permission
        string completed_year
        string scope_or_size
        uuid source_enquiry_id FK
        timestamp created_at
        timestamp updated_at
    }

    PROJECT_IMAGES {
        uuid id PK
        uuid project_id FK
        string storage_key
        string alt_text "REQUIRED"
        string caption
        string caption_ta
        integer order_index
        boolean is_cover
        string kind "general | before | after | plan"
        timestamp created_at
    }

    PROJECT_SERVICES {
        uuid project_id PK,FK
        uuid service_id PK,FK
    }

    PROJECT_PROGRESS_UPDATES {
        uuid id PK
        uuid project_id FK
        uuid posted_by FK
        text body
        boolean visible_to_customer
        timestamp created_at
    }

    PROJECT_MEDIA {
        uuid id PK
        uuid progress_update_id FK
        string storage_key
        string media_type "photo | video | document"
        timestamp created_at
    }

    TEAM_ASSIGNMENTS {
        uuid id PK
        uuid project_id FK
        uuid user_id FK
        string role "lead_carpenter | designer | supervisor | electrician | painter"
        timestamp assigned_from
        timestamp assigned_to
        timestamp created_at
    }

    MATERIALS {
        uuid id PK
        string name
        string category "plywood | laminate | hardware | paint | gypsum | glass | louvers"
        string brand
        string unit
        text notes
        timestamp created_at
        timestamp updated_at
    }

    PRICE_RULES {
        uuid id PK
        integer version "historical versioning"
        uuid service_id FK
        uuid material_id FK
        string tier "basic | standard | premium"
        numeric rate_per_sqft
        numeric labour_per_sqft
        numeric min_charge
        timestamp effective_from
        timestamp effective_to
        boolean active
        timestamp created_at
    }

    ESTIMATES {
        uuid id PK
        uuid enquiry_id FK
        jsonb inputs
        jsonb rule_versions "audit trail of exact rules used"
        numeric low_estimate
        numeric high_estimate
        text disclaimer
        timestamp created_at
    }

    QUOTATIONS {
        uuid id PK
        uuid enquiry_id FK
        string quotation_number UK
        string status "draft | sent | approved | rejected | revised"
        integer version
        timestamp valid_until
        numeric subtotal
        numeric labour
        numeric taxes
        numeric total
        text notes
        string pdf_storage_key
        timestamp created_at
        timestamp updated_at
    }

    QUOTATION_ITEMS {
        uuid id PK
        uuid quotation_id FK
        text description
        numeric qty
        string size
        numeric area_sqft
        numeric rate_per_sqft
        numeric amount
        timestamp created_at
    }

    DOCUMENTS {
        uuid id PK
        string owner_type "enquiry | project | customer | quotation"
        uuid owner_id "indexed"
        string storage_key
        string title
        string document_type "sealed_quotation | site_measurement_sketch | floor_plan | id_proof | invoice"
        timestamp created_at
    }

    TESTIMONIALS {
        uuid id PK
        uuid customer_id FK
        uuid project_id FK
        text testimonial_text
        boolean is_approved "strictly enforced before public display"
        timestamp approved_at
        string permission_proof
        timestamp created_at
    }

    CONVERSATIONS {
        uuid id PK
        string language "en | ta"
        string channel "text | voice | whatsapp"
        uuid enquiry_id FK
        timestamp started_at
        text summary
    }

    MESSAGES {
        uuid id PK
        uuid conversation_id FK
        string role "user | assistant | agent"
        text content
        timestamp created_at
    }

    CONSENTS {
        uuid id PK
        string subject_type "customer | enquiry | user"
        uuid subject_id
        string purpose "contact | chat_storage | voice | photo_upload"
        string text_version
        timestamp granted_at
        timestamp revoked_at
    }

    UPLOADS {
        uuid id PK
        uuid enquiry_id FK
        uuid conversation_id FK
        string storage_key
        string kind "room_photo | floor_plan | reference_image"
        timestamp retention_until
        timestamp created_at
    }
```

---

## Core Schema Features & Compliance Rules

1. **Strict Permission & Privacy Enforcement**:
   - `projects` cannot be displayed publicly unless `is_published = true AND has_client_permission = true`.
   - `testimonials` are hidden unless `is_approved = true`.
   - `consents` logs exact timestamps and text versions for data processing compliance.

2. **Auditable State Transitions**:
   - `enquiries.status` moves strictly across verified operational stages.
   - Any move to `lost` requires an explicit, non-empty `lost_reason`.
   - `enquiry_events` logs every transition with the actor and timestamp.

3. **Versioned Pricing Architecture**:
   - `price_rules` are versioned with `effective_from` and `effective_to`. Old rules are never overwritten in-place.
   - `estimates.rule_versions` stores a JSON snapshot of the rule IDs and versions that computed the estimate.
