CREATE TABLE `payees` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`display_ame` text,
	`type` text DEFAULT 'person' NOT NULL,
	`upi_id` text,
	`phone` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `payee_upi_id_idx` ON `payees` (`upi_id`);