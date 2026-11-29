CREATE TABLE "verb_progress" (
	"verb" text NOT NULL,
	"form" text NOT NULL,
	"right" integer DEFAULT 0 NOT NULL,
	"wrong" integer DEFAULT 0 NOT NULL,
	"last_right" boolean NOT NULL,
	"last_at" timestamp with time zone NOT NULL,
	CONSTRAINT "verb_progress_verb_form_pk" PRIMARY KEY("verb","form"),
	CONSTRAINT "verb_progress_counts" CHECK ("verb_progress"."right" >= 0 and "verb_progress"."wrong" >= 0)
);
