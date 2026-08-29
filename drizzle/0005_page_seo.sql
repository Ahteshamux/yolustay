CREATE TABLE "page_seo" (
	"path" text PRIMARY KEY NOT NULL,
	"seo_focus_keyword" text DEFAULT '' NOT NULL,
	"seo_title" text DEFAULT '' NOT NULL,
	"seo_description" text DEFAULT '' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
