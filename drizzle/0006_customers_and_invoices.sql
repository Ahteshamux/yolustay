CREATE TABLE "customers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"phone" text,
	"marketing_consent" boolean DEFAULT false NOT NULL,
	"consent_at" timestamp with time zone,
	"consent_source" text,
	"notes" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "customers_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "invoices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"invoice_no" text NOT NULL,
	"kind" text NOT NULL,
	"customer_id" uuid,
	"guest_name" text NOT NULL,
	"email" text,
	"cnic" text,
	"building" text NOT NULL,
	"unit_type" text NOT NULL,
	"check_in_date" text,
	"check_out_date" text,
	"nights" integer,
	"nightly_rate" integer NOT NULL,
	"total_amount" integer,
	"received" integer DEFAULT 0 NOT NULL,
	"balance" integer,
	"email_status" text DEFAULT 'not_sent' NOT NULL,
	"email_error" text,
	"emailed_at" timestamp with time zone,
	"created_by_slack_user" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "invoices_kind" CHECK ("invoices"."kind" in ('stay', 'token')),
	CONSTRAINT "invoices_email_status" CHECK ("invoices"."email_status" in ('not_sent', 'sent', 'failed'))
);
--> statement-breakpoint
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE set null ON UPDATE no action;